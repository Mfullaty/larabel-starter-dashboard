import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync, globSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

// Use the installed compiler so tests need no additional runner or dependency.
registerHooks({
    resolve(specifier, context, nextResolve) {
        if (
            specifier.startsWith('@/') ||
            (specifier.startsWith('.') &&
                /\.tsx?$/.test(context.parentURL || ''))
        ) {
            const base = specifier.startsWith('@/')
                ? new URL(
                      `../resources/js/${specifier.slice(2)}`,
                      import.meta.url,
                  )
                : new URL(specifier, context.parentURL);
            for (const suffix of ['.ts', '.tsx', '/index.ts', '/index.tsx']) {
                const url = new URL(`${base.href}${suffix}`);
                if (existsSync(url))
                    return { url: url.href, shortCircuit: true };
            }
        }
        return nextResolve(specifier, context);
    },
    load(url, context, nextLoad) {
        if (/\.tsx?$/.test(url)) {
            return {
                format: 'module',
                source: ts
                    .transpileModule(readFileSync(fileURLToPath(url), 'utf8'), {
                        compilerOptions: {
                            module: ts.ModuleKind.ESNext,
                            jsx: ts.JsxEmit.ReactJSX,
                            target: ts.ScriptTarget.ES2022,
                        },
                    })
                    .outputText.replace(
                        /import\.meta\.glob\((['"])(.*?)\1\)/g,
                        (_match, _quote, pattern) => {
                            const directory = fileURLToPath(new URL('.', url));
                            const entries = globSync(pattern, {
                                cwd: directory,
                            }).map((name) => {
                                const path = name.replaceAll('\\', '/');
                                const key = pattern.startsWith('./')
                                    ? `./${path}`
                                    : path;
                                return `${JSON.stringify(key)}: () => import(${JSON.stringify(new URL(path, url).href)})`;
                            });
                            return `({${entries.join(',')}})`;
                        },
                    ),
                shortCircuit: true,
            };
        }
        return nextLoad(url, context);
    },
});

const { readRuntimeDefaults, buildThemeCss } =
    await import('../resources/js/lib/theme/apply.ts');
const { migrateThemeData } =
    await import('../resources/js/lib/theme/storage.ts');
const { initThemeStore, themeStore } =
    await import('../resources/js/lib/theme/store.ts');

const { createInertiaApp } = await import('@inertiajs/react');
const { renderToString } = await import('react-dom/server');
const { withTemplate } = await import('../resources/js/templates/inertia.tsx');
const { loadTemplate } = await import('../resources/js/templates/registry.ts');
const defaultTemplate = await loadTemplate('default');
const { default: Appearance } =
    await import('../resources/js/pages/settings/appearance.tsx');

let dark = true;
let restored = false;
const root = {
    classList: {
        contains: () => dark,
        remove: () => {
            dark = false;
        },
        toggle: (_name, value) => {
            dark = value;
        },
    },
    appendChild() {},
};
const parent = {
    appendChild() {
        restored = true;
    },
};
const style = {
    parentNode: parent,
    nextSibling: null,
    remove() {},
    textContent: '',
};
globalThis.document = {
    documentElement: root,
    getElementById: () => style,
    createElement: () => ({ remove() {}, style: {} }),
};
globalThis.getComputedStyle = (element) => ({
    getPropertyValue: (key) =>
        key === '--radius'
            ? '0.625rem'
            : element === root && !dark
              ? 'white'
              : 'black',
});
let stored = null;
let failStorage = false;
globalThis.window = {
    localStorage: {
        getItem: () => stored,
        setItem: (_key, value) => {
            if (failStorage) throw Error('blocked');
            stored = value;
        },
        removeItem: () => {
            if (failStorage) throw Error('blocked');
            stored = null;
        },
    },
    addEventListener() {},
};
let pendingFrame = null;
globalThis.requestAnimationFrame = (callback) => {
    pendingFrame = callback;
    return 1;
};
globalThis.cancelAnimationFrame = () => {
    pendingFrame = null;
};
const flushThemeFrame = () => {
    const callback = pendingFrame;
    pendingFrame = null;
    callback?.();
};

await test('defaults remain separate when the page starts dark and restore DOM state', () => {
    const defaults = readRuntimeDefaults();
    assert.equal(defaults.light.background, 'white');
    assert.equal(defaults.dark.background, 'black');
    assert.equal(dark, true);
    assert.equal(restored, true);
    assert.match(
        buildThemeCss({ light: { background: 'black' }, dark: {} }, defaults),
        /--background: black/,
    );
});

await test('imports reject declaration injection and malformed radii while retaining valid stacks', () => {
    const theme = migrateThemeData({
        version: 1,
        light: { primary: '#ffffff', unknown: 'red' },
        radius: '1..2rem',
        fonts: { sans: 'Arial; color: red', heading: 'Georgia, serif' },
    });
    assert.equal(theme.radius, undefined);
    assert.equal(theme.fonts.sans, undefined);
    assert.equal(theme.fonts.heading, 'Georgia, serif');
    assert.deepEqual(Object.keys(theme.light), ['primary']);
    for (const radius of ['0rem', '.5em', '12px', '0.625rem']) {
        assert.equal(migrateThemeData({ version: 1, radius }).radius, radius);
    }
    for (const radius of ['.rem', '1.2.3px', '-1rem', '1rem; color:red']) {
        assert.equal(
            migrateThemeData({ version: 1, radius }).radius,
            undefined,
        );
    }
    for (const sans of ['Arial\ncolor:red', 'Arial\\3b color:red', 'Arial{}']) {
        assert.equal(
            migrateThemeData({ version: 1, fonts: { sans } }).fonts,
            undefined,
        );
    }
});

await test('failed save/reset preserves saved state and dirty edits; discard restores the saved draft', () => {
    initThemeStore('dark');
    themeStore.setTokenValue('light', 'primary', 'red');
    assert.equal(themeStore.save(), true);
    const saved = themeStore.getSnapshot().saved;
    themeStore.setTokenValue('light', 'primary', 'blue');
    failStorage = true;
    assert.equal(themeStore.save(), false);
    assert.equal(themeStore.resetAndSave(), false);
    assert.equal(themeStore.getSnapshot().saved, saved);
    assert.equal(themeStore.getSnapshot().draft.light.primary, 'blue');
    assert.equal(themeStore.getSnapshot().isDirty, true);
    themeStore.discard();
    assert.equal(themeStore.getSnapshot().draft.light.primary, 'red');
    assert.equal(themeStore.getSnapshot().isDirty, false);
    failStorage = false;
    assert.equal(themeStore.resetAndSave(), true);
    assert.equal(stored, null);
    assert.deepEqual(themeStore.getSnapshot().draft.light, {});
});

await test('pre-paint script drops injected CSS before creating a stylesheet', () => {
    const blade = readFileSync(
        new URL('../resources/views/app.blade.php', import.meta.url),
        'utf8',
    );
    assert.ok(
        blade.indexOf('@vite([') < blade.indexOf('Pre-paint blocking script'),
    );
    const script = [...blade.matchAll(/<script>([\s\S]*?)<\/script>/g)][1][1];
    let css = '';
    vm.runInNewContext(script, {
        localStorage: {
            getItem: () =>
                JSON.stringify({
                    light: {
                        primary: 'red; } body { display:none',
                        background: 'white',
                    },
                    dark: { primary: 'blue; color:red' },
                    fonts: {
                        sans: 'Arial; color:red',
                        heading: 'Georgia, serif',
                    },
                    radius: '1..2rem',
                }),
        },
        CSS: {
            supports: (_property, value) =>
                ['white', 'red', 'blue'].includes(value),
        },
        document: {
            documentElement: { dataset: { template: 'default' } },
            createElement: () => ({}),
            head: {
                appendChild: (element) => {
                    css = element.textContent;
                },
            },
        },
    });
    assert.match(css, /--background: white/);
    assert.match(css, /--font-heading: Georgia, serif/);
    assert.doesNotMatch(
        css,
        /display|color:red|--radius|--primary|--font-sans/,
    );
});

await test('draft edits update global app layout styles before save, with undo, redo and discard', () => {
    themeStore.discard();
    const saved = themeStore.getSnapshot().saved;
    const beforeStorage = stored;
    themeStore.setTokenValue('light', 'background', 'oklch(0.9 0.02 250)');
    flushThemeFrame();
    assert.match(
        style.textContent,
        /:root[\s\S]*--background: oklch\(0.9 0.02 250\)/,
    );
    themeStore.setTokenValue('dark', 'sidebar', 'oklch(0.2 0.03 250)');
    flushThemeFrame();
    assert.match(
        style.textContent,
        /\.dark[\s\S]*--sidebar: oklch\(0.2 0.03 250\)/,
    );
    themeStore.setRadius('1rem');
    flushThemeFrame();
    assert.match(style.textContent, /--radius: 1rem/);
    assert.equal(themeStore.getSnapshot().saved, saved);
    assert.equal(stored, beforeStorage);
    assert.equal(themeStore.getSnapshot().isDirty, true);
    themeStore.undo();
    assert.doesNotMatch(style.textContent, /--radius: 1rem/);
    themeStore.redo();
    assert.match(style.textContent, /--radius: 1rem/);
    themeStore.discard();
    assert.equal(
        style.textContent,
        buildThemeCss(saved, themeStore.getSnapshot().defaults),
    );
    assert.equal(themeStore.getSnapshot().isDirty, false);
});

await test('appearance settings keep the customizer on the page without a sample dashboard', async () => {
    const originalWindow = globalThis.window;
    const originalDocument = globalThis.document;
    delete globalThis.window;
    delete globalThis.document;
    try {
        const renderAppearance = await createInertiaApp({
            resolve: () => Appearance,
            withApp: withTemplate,
        });
        const page = {
            component: 'settings/appearance',
            props: {
                name: 'Edutrio',
                auth: {
                    user: {
                        id: 1,
                        name: 'Test User',
                        email: 'test@example.com',
                    },
                },
                sidebarOpen: true,
            },
            url: '/settings/appearance',
            version: null,
        };
        const settings = await renderAppearance(page, renderToString);
        assert.match(settings.body, /Appearance settings/);
        assert.match(settings.body, /Loading theme definitions/);
        assert.doesNotMatch(
            settings.body,
            /Live Preview|Customize on dashboard|customize=theme/,
        );
        // Let Inertia finish deferred SSR work before restoring the DOM test doubles.
        await new Promise((resolve) => setImmediate(resolve));
    } finally {
        await new Promise((resolve) => setImmediate(resolve));
        globalThis.window = originalWindow;
        globalThis.document = originalDocument;
    }
});

await test('existing and new components use theme colours and scalable corner radii', () => {
    const root = new URL('../resources/js/', import.meta.url);
    const violations = [];
    const fixedColour =
        /(?:bg|text|border|ring|outline|stroke|fill|decoration|shadow|from|via|to)-(?:white|black)(?=[/\s"'`])|(?:bg|text|border|ring|outline|stroke|fill|decoration|shadow|from|via|to)-(?:neutral|gray|slate|zinc|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d+|(?:bg|text|border|ring|outline|stroke|fill|decoration|shadow|from|via|to)-\[[^\]\n]*(?:#|rgba?\(|hsla?\(|oklch\()/;
    for (const name of readdirSync(root, {
        recursive: true,
        encoding: 'utf8',
    })) {
        if (
            !/\.tsx?$/.test(name) ||
            /^(?:actions|routes|wayfinder)[\\/]/.test(name)
        )
            continue;
        let source = readFileSync(
            new URL(name.replaceAll('\\', '/'), root),
            'utf8',
        );
        // Machine-readable QR codes need a fixed white surface; picker swatch values are data.
        if (
            name.replaceAll('\\', '/') ===
            'components/two-factor-setup-modal.tsx'
        ) {
            source = source.replace('bg-white', '');
        }
        source.split('\n').forEach((line, index) => {
            if (
                fixedColour.test(line) ||
                (/rounded-\[\d+(?:px|rem|em)\]/.test(line) &&
                    !name.endsWith('tooltip.tsx'))
            ) {
                violations.push(`${name}:${index + 1}: ${line.trim()}`);
            }
        });
    }
    assert.deepEqual(
        violations,
        [],
        'Use semantic theme utilities instead of fixed palette colours or radii',
    );
    assert.equal(
        JSON.parse(
            readFileSync(
                new URL('../components.json', import.meta.url),
                'utf8',
            ),
        ).tailwind.cssVariables,
        true,
    );
});

await test('compiled colour, radius and font utilities retain runtime CSS variable references', async () => {
    const { compile } = await import('tailwindcss');
    const source = readFileSync(
        new URL('../resources/css/app.css', import.meta.url),
        'utf8',
    ).replace(/^@import[^;]+;\s*/gm, '');
    const compiler = await compile(`${source}\n@tailwind utilities;`);
    const css = compiler.build([
        'bg-primary',
        'text-destructive-foreground',
        'rounded-lg',
        'font-sans',
        'font-heading',
    ]);
    assert.match(css, /background-color: var\(--primary\)/);
    assert.match(css, /color: var\(--destructive-foreground\)/);
    assert.match(css, /border-radius: var\(--radius\)/);
    assert.match(css, /font-family: var\(--font-sans\)/);
    assert.match(css, /font-family: var\(--font-heading\)/);
});

await test('default key colour pairs retain readable text in both modes', async () => {
    const { getContrastRatio } =
        await import('../resources/js/lib/theme/color.ts');
    const { CONTRAST_PAIRS } =
        await import('../resources/js/lib/theme/tokens.ts');
    const css = readFileSync(
        new URL('../resources/css/app.css', import.meta.url),
        'utf8',
    );
    for (const selector of [':root', '.dark']) {
        const block = css.slice(css.indexOf(`${selector} {`)).split('}')[0];
        for (const pair of CONTRAST_PAIRS) {
            const background = block.match(
                new RegExp(`--${pair.backgroundToken}: ([^;]+);`),
            )[1];
            const foreground = block.match(
                new RegExp(`--${pair.foregroundToken}: ([^;]+);`),
            )[1];
            assert.ok(
                getContrastRatio(background, foreground) >= 4.5,
                `${selector} ${pair.label} should meet AA; ratio ${getContrastRatio(background, foreground)}`,
            );
        }
    }
});

await test('Default eagerly resolves all slots before render and unknown chunks fall back safely', async () => {
    const { SLOT_NAMES } =
        await import('../resources/js/templates/contract.ts');
    for (const name of SLOT_NAMES)
        assert.equal(typeof defaultTemplate.layouts[name], 'function', name);
    const fallback = await loadTemplate('removed-template');
    assert.equal(fallback.slug, 'default');
    assert.equal(fallback.loadError, true);
});

await test('token persistence records the template baseline without losing draft data', () => {
    themeStore.attachTemplate('default');
    themeStore.setTokenValue('light', 'primary', 'oklch(0.3 0.02 100)');
    assert.equal(themeStore.save(), true);
    assert.equal(JSON.parse(stored).template, 'default');
    assert.equal(JSON.parse(stored).light.primary, 'oklch(0.3 0.02 100)');
    themeStore.resetAndSave();
});

await test('school navigation retains nested matches and all requested module groups', async () => {
    const { SCHOOL_NAVIGATION, filterSchoolNavigation } =
        await import('../resources/js/lib/school-navigation.ts');
    assert.equal(SCHOOL_NAVIGATION.length, 24);
    assert.equal(new Set(SCHOOL_NAVIGATION.map((item) => item.title)).size, 24);
    assert.equal(
        filterSchoolNavigation(SCHOOL_NAVIGATION, '   '),
        SCHOOL_NAVIGATION,
    );
    const result = filterSchoolNavigation(SCHOOL_NAVIGATION, ' question bank ');
    assert.equal(result.length, 1);
    assert.equal(result[0].title, 'Examinations');
    assert.equal(result[0].children[0].title, 'Online Examinations');
    assert.equal(result[0].children[0].children[0].title, 'Question Bank');
    assert.deepEqual(
        filterSchoolNavigation(SCHOOL_NAVIGATION, 'no such module'),
        [],
    );
    assert.equal(
        SCHOOL_NAVIGATION.find(
            (item) => item.title === 'System Settings',
        ).children.filter((item) => item.title === 'Custom Fields').length,
        1,
    );
});
