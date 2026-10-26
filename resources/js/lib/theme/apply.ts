import { COLOR_TOKENS, DEFAULT_RADIUS } from './tokens';
import type { ColorToken, ThemeOverrides } from './types';

export const THEME_STYLE_ELEMENT_ID = 'theme-overrides';

export interface RuntimeThemeDefaults {
    light: Record<ColorToken, string>;
    dark: Record<ColorToken, string>;
    radius: string;
}

let cachedDefaults: RuntimeThemeDefaults | null = null;
let cachedTemplate: string | null = null;
let rafId: number | null = null;
let pendingCss: string | null = null;

/**
 * Reads the base default variables from the compiled stylesheet at runtime.
 * Temporarily disables the overrides <style> element if present to get true app.css values.
 */
export function readRuntimeDefaults(): RuntimeThemeDefaults {
    if (typeof document === 'undefined') {
        const emptyMap = {} as Record<ColorToken, string>;
        return { light: emptyMap, dark: emptyMap, radius: DEFAULT_RADIUS };
    }

    const template = document.documentElement.dataset?.template || 'default';
    if (cachedDefaults && cachedTemplate === template) return cachedDefaults;
    cachedTemplate = template;

    const styleEl = document.getElementById(THEME_STYLE_ELEMENT_ID);
    const root = document.documentElement;
    const wasDark = root.classList.contains('dark');
    let previousParent: Node | null = null;
    let nextSibling: Node | null = null;

    if (styleEl && styleEl.parentNode) {
        previousParent = styleEl.parentNode;
        nextSibling = styleEl.nextSibling;
        styleEl.remove();
    }

    try {
        root.classList.remove('dark');
        const rootStyle = getComputedStyle(document.documentElement);
        const lightMap = {} as Record<ColorToken, string>;

        for (const token of COLOR_TOKENS) {
            const val = rootStyle.getPropertyValue(`--${token}`).trim();
            lightMap[token as ColorToken] = val;
        }

        const radiusVal =
            rootStyle.getPropertyValue('--radius').trim() || DEFAULT_RADIUS;

        // Dark probe
        const darkProbe = document.createElement('div');
        darkProbe.className = 'dark';
        darkProbe.style.display = 'none';
        document.documentElement.appendChild(darkProbe);
        const darkStyle = getComputedStyle(darkProbe);
        const darkMap = {} as Record<ColorToken, string>;

        for (const token of COLOR_TOKENS) {
            const val = darkStyle.getPropertyValue(`--${token}`).trim();
            darkMap[token as ColorToken] = val;
        }

        darkProbe.remove();

        cachedDefaults = {
            light: lightMap,
            dark: darkMap,
            radius: radiusVal,
        };

        return cachedDefaults;
    } finally {
        root.classList.toggle('dark', wasDark);
        if (styleEl && previousParent) {
            if (nextSibling) {
                previousParent.insertBefore(styleEl, nextSibling);
            } else {
                previousParent.appendChild(styleEl);
            }
        }
    }
}

/**
 * Builds CSS stylesheet content containing only tokens that differ from defaults.
 */
export function buildThemeCss(
    theme: ThemeOverrides,
    defaults?: RuntimeThemeDefaults | null,
): string {
    const lightRules: string[] = [];
    const darkRules: string[] = [];

    const lightDefaults = defaults?.light;
    const darkDefaults = defaults?.dark;
    const defaultRadius = defaults?.radius || DEFAULT_RADIUS;

    // Light color overrides
    for (const [key, value] of Object.entries(theme.light)) {
        if (!value) continue;
        const token = key as ColorToken;
        if (!lightDefaults || lightDefaults[token]?.trim() !== value.trim()) {
            lightRules.push(`  --${token}: ${value};`);
        }
    }

    // Radius override
    if (
        theme.radius &&
        (!defaults || theme.radius.trim() !== defaultRadius.trim())
    ) {
        lightRules.push(`  --radius: ${theme.radius};`);
    }

    // Font overrides
    if (theme.fonts?.sans) {
        lightRules.push(`  --font-sans: ${theme.fonts.sans};`);
    }
    if (theme.fonts?.heading) {
        lightRules.push(`  --font-heading: ${theme.fonts.heading};`);
    }

    // Dark color overrides
    for (const [key, value] of Object.entries(theme.dark)) {
        if (!value) continue;
        const token = key as ColorToken;
        if (!darkDefaults || darkDefaults[token]?.trim() !== value.trim()) {
            darkRules.push(`  --${token}: ${value};`);
        }
    }

    const blocks: string[] = [];
    if (lightRules.length > 0) {
        blocks.push(`:root {\n${lightRules.join('\n')}\n}`);
    }
    if (darkRules.length > 0) {
        blocks.push(`.dark {\n${darkRules.join('\n')}\n}`);
    }

    return blocks.join('\n\n');
}

/**
 * Writes the given CSS string directly into the #theme-overrides element.
 */
function commitCssToDom(css: string): void {
    if (typeof document === 'undefined') {
        return;
    }

    let styleEl = document.getElementById(
        THEME_STYLE_ELEMENT_ID,
    ) as HTMLStyleElement | null;

    if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.id = THEME_STYLE_ELEMENT_ID;
        document.head.appendChild(styleEl);
    }

    if (styleEl.textContent !== css) {
        styleEl.textContent = css;
    }
}

/**
 * Applies the given theme overrides to the DOM.
 * Rapid updates (e.g. slider drags) are throttled with requestAnimationFrame.
 */
export function applyTheme(
    theme: ThemeOverrides,
    defaults?: RuntimeThemeDefaults | null,
    immediate = false,
): void {
    if (typeof window === 'undefined') {
        return;
    }

    const css = buildThemeCss(theme, defaults);

    if (immediate) {
        if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
        pendingCss = null;
        commitCssToDom(css);
        return;
    }

    pendingCss = css;

    if (rafId === null) {
        rafId = requestAnimationFrame(() => {
            rafId = null;
            if (pendingCss !== null) {
                commitCssToDom(pendingCss);
                pendingCss = null;
            }
        });
    }
}

/**
 * Generates ready-to-paste CSS block for app.css backup.
 */
export function getCopyableCss(
    theme: ThemeOverrides,
    defaults?: RuntimeThemeDefaults | null,
): string {
    return buildThemeCss(theme, defaults);
}
