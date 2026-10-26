<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use RuntimeException;

class TemplateSettings
{
    /** @return array{template: string, updated_at: ?string, updated_by: ?int} */
    public function current(): array
    {
        return $this->locked(LOCK_SH, function (): array {
            $value = Cache::store(config('template-settings.cache_store'))->rememberForever($this->cacheKey(), fn (): array => $this->read());

            return is_array($value) && isset(config('templates')[$value['template'] ?? '']) ? $value : $this->defaults();
        });
    }

    public function update(string $template, int $userId, ?string $expectedUpdatedAt): void
    {
        $this->locked(LOCK_EX, function () use ($template, $userId, $expectedUpdatedAt): void {
            $current = $this->read();
            if ($current['updated_at'] !== $expectedUpdatedAt) {
                throw ValidationException::withMessages(['template' => 'The app design changed while you were editing. Review the current design and try again.']);
            }
            $path = $this->path();
            $temporary = tempnam(dirname($path), 'template-');
            if ($temporary === false) {
                throw new RuntimeException('Could not prepare template settings.');
            }
            try {
                $json = json_encode(['template' => $template, 'updated_at' => now()->format('Y-m-d\TH:i:s.uP'), 'updated_by' => $userId], JSON_THROW_ON_ERROR | JSON_PRETTY_PRINT);
                if (file_put_contents($temporary, $json) === false || ! rename($temporary, $path)) {
                    throw new RuntimeException('Could not save template settings.');
                }
                Cache::store(config('template-settings.cache_store'))->forget($this->cacheKey());
            } finally {
                if (is_file($temporary)) {
                    unlink($temporary);
                }
            }
        });
    }

    /** @return array{template: string, updated_at: ?string, updated_by: ?int} */
    private function read(): array
    {
        $path = $this->path();
        if (! is_file($path)) {
            return $this->defaults();
        }
        $contents = file_get_contents($path);
        $value = $contents === false ? null : json_decode($contents, true);
        if (! is_array($value) || ! is_string($value['template'] ?? null) || ! isset(config('templates')[$value['template']]) || ! is_string($value['updated_at'] ?? null) || ! is_int($value['updated_by'] ?? null)) {
            return $this->defaults();
        }

        return ['template' => $value['template'], 'updated_at' => $value['updated_at'], 'updated_by' => $value['updated_by']];
    }

    /** @return array{template: string, updated_at: null, updated_by: null} */
    private function defaults(): array
    {
        return ['template' => 'default', 'updated_at' => null, 'updated_by' => null];
    }

    private function path(): string
    {
        $disk = config('template-settings.disk');
        if (config("filesystems.disks.{$disk}.driver") !== 'local') {
            throw new RuntimeException('Template settings require a local or shared filesystem disk for atomic rename.');
        }

        return Storage::disk($disk)->path('template.json');
    }

    private function cacheKey(): string
    {
        return 'template-settings:'.hash('sha256', $this->path());
    }

    private function locked(int $operation, callable $callback): mixed
    {
        $path = $this->path();
        if (! is_dir(dirname($path)) && ! mkdir(dirname($path), 0755, true) && ! is_dir(dirname($path))) {
            throw new RuntimeException('Could not create template settings directory.');
        }
        $handle = fopen($path.'.lock', 'c');
        if ($handle === false) {
            throw new RuntimeException('Could not open template settings lock.');
        }
        try {
            if (! flock($handle, $operation)) {
                throw new RuntimeException('Could not lock template settings.');
            }

            return $callback();
        } finally {
            flock($handle, LOCK_UN);
            fclose($handle);
        }
    }
}
