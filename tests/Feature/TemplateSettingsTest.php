<?php

namespace Tests\Feature;

use App\Models\User;
use App\Services\TemplateSettings;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class TemplateSettingsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('templates');
        config(['template-settings.cache_store' => 'array', 'inertia.ssr.enabled' => false]);
        $this->withoutVite();
    }

    public function test_authenticated_user_can_save_the_app_wide_template(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user)->from('/settings/appearance')->put(route('template.update'), [
            'template' => 'default', 'expected_updated_at' => null,
        ])->assertRedirect('/settings/appearance')->assertSessionHasNoErrors();
        $saved = json_decode(Storage::disk('templates')->get('template.json'), true);
        $this->assertSame('default', $saved['template']);
        $this->assertSame($user->id, $saved['updated_by']);
        $this->assertNotEmpty($saved['updated_at']);
    }

    public function test_a_user_denied_by_the_gate_gets_403(): void
    {
        Gate::define('manage-templates', fn (User $user): bool => false);
        $this->actingAs(User::factory()->create())->putJson(route('template.update'), ['template' => 'default', 'expected_updated_at' => null])->assertForbidden();
        Storage::disk('templates')->assertMissing('template.json');
    }

    public function test_invalid_slug_gets_422(): void
    {
        $this->actingAs(User::factory()->create())->putJson(route('template.update'), ['template' => '../unknown', 'expected_updated_at' => null])->assertUnprocessable()->assertJsonValidationErrors('template');
    }

    public function test_missing_and_corrupt_settings_fall_back_to_default(): void
    {
        $service = app(TemplateSettings::class);
        $this->assertSame('default', $service->current()['template']);
        Storage::disk('templates')->put('template.json', '{broken');
        $this->assertSame('default', $service->current()['template']);
    }

    public function test_removed_slug_falls_back_even_when_it_was_cached(): void
    {
        config(['templates.retired' => ['slug' => 'retired']]);
        Storage::disk('templates')->put('template.json', json_encode(['template' => 'retired', 'updated_at' => '2026-10-26', 'updated_by' => 1]));
        $this->assertSame('retired', app(TemplateSettings::class)->current()['template']);
        config(['templates' => ['default' => config('templates.default')]]);
        $this->assertSame('default', app(TemplateSettings::class)->current()['template']);
    }

    public function test_stale_second_writer_cannot_overwrite_the_first(): void
    {
        $user = User::factory()->create();
        $payload = ['template' => 'default', 'expected_updated_at' => null];
        $this->actingAs($user)->putJson(route('template.update'), $payload)->assertRedirect();
        $original = Storage::disk('templates')->get('template.json');
        $this->putJson(route('template.update'), $payload)->assertUnprocessable()->assertJsonValidationErrors('template');
        $this->assertSame($original, Storage::disk('templates')->get('template.json'));
    }

    public function test_blade_and_inertia_render_the_active_template(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user)->get(route('appearance.edit'))->assertOk()->assertSee('data-template="default"', false);
        $this->get(route('dashboard'))->assertInertia(fn (AssertableInertia $page) => $page->where('template', 'default')->where('canManageTemplates', true));
    }
}
