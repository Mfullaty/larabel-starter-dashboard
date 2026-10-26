<!DOCTYPE html>
<html data-template="{{ $template ?? 'default' }}" lang="{{ str_replace('_', '-', app()->getLocale()) }}" @class(['dark' => ($appearance ?? 'system') == 'dark'])>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        {{-- Inline script to detect system dark mode preference and apply it immediately --}}
        <script>
            (function() {
                const appearance = '{{ $appearance ?? "system" }}';

                if (appearance === 'system') {
                    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

                    if (prefersDark) {
                        document.documentElement.classList.add('dark');
                    }
                }
            })();
        </script>

        <link rel="icon" href="/favicon.ico" sizes="any">
        <link rel="icon" href="/favicon.svg" type="image/svg+xml">
        <link rel="apple-touch-icon" href="/apple-touch-icon.png">

        @fonts

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])

        {{-- Pre-paint blocking script to apply custom theme overrides without flash --}}
        <script>
            (function() {
                try {
                    var raw = localStorage.getItem('app-theme:v1');
                    if (!raw) return;
                    var data = JSON.parse(raw);
                    if (!data || typeof data !== 'object') return;
                    if ((data.template || 'default') !== document.documentElement.dataset.template) return;

                    var lightRules = [];
                    var darkRules = [];

                    if (data.light && typeof data.light === 'object') {
                        for (var key in data.light) {
                            if (Object.prototype.hasOwnProperty.call(data.light, key) && data.light[key]) {
                                if (/^[a-z0-9-]+$/i.test(key) && typeof data.light[key] === 'string' && !/[;{}<>\\\r\n]/.test(data.light[key]) && CSS.supports('color', data.light[key])) {
                                    lightRules.push('  --' + key + ': ' + data.light[key] + ';');
                                }
                            }
                        }
                    }

                    if (typeof data.radius === 'string' && /^(?:\d+(?:\.\d+)?|\.\d+)(rem|px|em)$/i.test(data.radius.trim())) {
                        lightRules.push('  --radius: ' + data.radius + ';');
                    }

                    if (data.fonts && typeof data.fonts === 'object') {
                        if (typeof data.fonts.sans === 'string' && data.fonts.sans.length < 200 && !/[<>{};\\\r\n]/.test(data.fonts.sans)) {
                            lightRules.push('  --font-sans: ' + data.fonts.sans + ';');
                        }
                        if (typeof data.fonts.heading === 'string' && data.fonts.heading.length < 200 && !/[<>{};\\\r\n]/.test(data.fonts.heading)) {
                            lightRules.push('  --font-heading: ' + data.fonts.heading + ';');
                        }
                    }

                    if (data.dark && typeof data.dark === 'object') {
                        for (var dKey in data.dark) {
                            if (Object.prototype.hasOwnProperty.call(data.dark, dKey) && data.dark[dKey]) {
                                if (/^[a-z0-9-]+$/i.test(dKey) && typeof data.dark[dKey] === 'string' && !/[;{}<>\\\r\n]/.test(data.dark[dKey]) && CSS.supports('color', data.dark[dKey])) {
                                    darkRules.push('  --' + dKey + ': ' + data.dark[dKey] + ';');
                                }
                            }
                        }
                    }

                    var blocks = [];
                    if (lightRules.length > 0) {
                        blocks.push(':root {\n' + lightRules.join('\n') + '\n}');
                    }
                    if (darkRules.length > 0) {
                        blocks.push('.dark {\n' + darkRules.join('\n') + '\n}');
                    }

                    if (blocks.length > 0) {
                        var style = document.createElement('style');
                        style.id = 'theme-overrides';
                        style.textContent = blocks.join('\n\n');
                        document.head.appendChild(style);
                    }
                } catch (e) {
                    // Fall back to default
                }
            })();
        </script>

        <x-inertia::head>
            <title>{{ config('app.name', 'Laravel') }}</title>
        </x-inertia::head>
    </head>
    <body class="font-sans antialiased">
        <x-inertia::app />
    </body>
</html>
