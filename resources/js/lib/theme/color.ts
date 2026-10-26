import {
    formatHex,
    formatHex8,
    oklch as toOklch,
    parse,
    wcagContrast,
    type Oklch,
} from 'culori';

export interface ParsedOklch {
    l: number; // 0 to 1
    c: number; // 0 to ~0.4
    h: number; // 0 to 360 (or undefined if achromatic)
    alpha?: number; // 0 to 1
    hadPercentAlpha?: boolean;
}

/**
 * Parses any supported CSS color string (oklch, hex, rgb, hsl, named) into an OKLCH object.
 */
export function parseColor(input: string): ParsedOklch | null {
    if (!input || typeof input !== 'string') {
        return null;
    }

    const trimmed = input.trim();
    if (!trimmed) {
        return null;
    }

    try {
        const parsed = parse(trimmed);
        if (!parsed) {
            return null;
        }

        const oklch = toOklch(parsed);
        if (!oklch) {
            return null;
        }

        const hadPercentAlpha = /oklch\([^/]+\/\s*[\d.]+\s*%\s*\)/i.test(
            trimmed,
        );

        return {
            l: typeof oklch.l === 'number' && !isNaN(oklch.l) ? oklch.l : 0,
            c: typeof oklch.c === 'number' && !isNaN(oklch.c) ? oklch.c : 0,
            h:
                typeof oklch.h === 'number' && !isNaN(oklch.h)
                    ? (oklch.h + 360) % 360
                    : 0,
            alpha:
                typeof oklch.alpha === 'number' && !isNaN(oklch.alpha)
                    ? oklch.alpha
                    : undefined,
            hadPercentAlpha,
        };
    } catch {
        return null;
    }
}

/**
 * Validates whether a color string can be parsed.
 */
export function isValidColor(input: string): boolean {
    return parseColor(input) !== null;
}

/**
 * Round a number to specified decimal places without trailing zeros.
 */
function roundTo(value: number, decimals: number): number {
    const factor = Math.pow(10, decimals);
    return Math.round(value * factor) / factor;
}

/**
 * Formats a parsed OKLCH color back to a CSS string.
 * Example: "oklch(0.228 0.013 107.4)" or "oklch(1 0 0 / 10%)"
 */
export function formatOklch(color: ParsedOklch): string {
    const l = Math.min(1, Math.max(0, roundTo(color.l, 3)));
    const c = Math.max(0, roundTo(color.c, 3));
    const h = roundTo(color.h ?? 0, 1);

    if (typeof color.alpha === 'number' && color.alpha < 1) {
        if (color.hadPercentAlpha) {
            const pct = Math.round(color.alpha * 100);
            return `oklch(${l} ${c} ${h} / ${pct}%)`;
        }
        const alpha = roundTo(color.alpha, 2);
        return `oklch(${l} ${c} ${h} / ${alpha})`;
    }

    return `oklch(${l} ${c} ${h})`;
}

/**
 * Normalizes any color input to oklch format. Returns null if invalid.
 */
export function normalizeToOklch(input: string): string | null {
    const parsed = parseColor(input);
    if (!parsed) {
        return null;
    }
    return formatOklch(parsed);
}

/**
 * Converts any valid color input to Hex string (#rrggbb or #rrggbbaa).
 */
export function toHex(input: string): string {
    const parsed = parseColor(input);
    if (!parsed) {
        return '#000000';
    }

    try {
        const oklchObj: Oklch = {
            mode: 'oklch',
            l: parsed.l,
            c: parsed.c,
            h: parsed.h,
            alpha: parsed.alpha,
        };

        if (typeof parsed.alpha === 'number' && parsed.alpha < 1) {
            return formatHex8(oklchObj) ?? '#000000';
        }
        return formatHex(oklchObj) ?? '#000000';
    } catch {
        return '#000000';
    }
}

/**
 * Converts Hex string to normalized OKLCH string, optionally preserving original alpha.
 */
export function hexToOklch(hex: string, alphaOverride?: number): string | null {
    const parsed = parseColor(hex);
    if (!parsed) {
        return null;
    }

    if (typeof alphaOverride === 'number') {
        parsed.alpha = alphaOverride;
        parsed.hadPercentAlpha = true;
    }

    return formatOklch(parsed);
}

/**
 * Calculates WCAG 2 contrast ratio between two color strings.
 * Minimum is 1, Maximum is 21.
 */
export function getContrastRatio(color1: string, color2: string): number {
    try {
        const p1 = parseColor(color1);
        const p2 = parseColor(color2);
        if (!p1 || !p2) {
            return 1;
        }

        const o1: Oklch = {
            mode: 'oklch',
            l: p1.l,
            c: p1.c,
            h: p1.h,
        };
        const o2: Oklch = {
            mode: 'oklch',
            l: p2.l,
            c: p2.c,
            h: p2.h,
        };

        const contrast = wcagContrast(o1, o2);
        return typeof contrast === 'number' && !isNaN(contrast)
            ? roundTo(contrast, 2)
            : 1;
    } catch {
        return 1;
    }
}

/**
 * Evaluates WCAG compliance.
 * AA normal text: >= 4.5:1
 * AA large text (or AAA large text): >= 3:1
 * AAA normal text: >= 7:1
 */
export function getWcagScore(ratio: number) {
    return {
        aa: ratio >= 4.5,
        aaa: ratio >= 7.0,
        aaLarge: ratio >= 3.0,
    };
}

/**
 * Nudges foreground color lightness to achieve at least 4.5:1 contrast against the background.
 */
export function nudgeForegroundToPass(
    background: string,
    foreground: string,
    targetRatio = 4.55,
): string {
    const bgParsed = parseColor(background);
    const fgParsed = parseColor(foreground);
    if (!bgParsed || !fgParsed) {
        return foreground;
    }

    let currentRatio = getContrastRatio(background, foreground);
    if (currentRatio >= targetRatio) {
        return foreground;
    }

    // Determine direction: if background is light (l > 0.5), make fg darker; else lighter
    const darkenDirection = bgParsed.l > 0.5;
    const testColor: ParsedOklch = { ...fgParsed };

    // Try primary direction in small steps
    for (let step = 0; step < 50; step++) {
        if (darkenDirection) {
            testColor.l = Math.max(0, testColor.l - 0.02);
        } else {
            testColor.l = Math.min(1, testColor.l + 0.02);
        }

        const candidate = formatOklch(testColor);
        currentRatio = getContrastRatio(background, candidate);
        if (currentRatio >= targetRatio) {
            return candidate;
        }

        if (
            (darkenDirection && testColor.l <= 0) ||
            (!darkenDirection && testColor.l >= 1)
        ) {
            break;
        }
    }

    // If primary direction couldn't reach target, try the opposite direction
    testColor.l = fgParsed.l;
    for (let step = 0; step < 50; step++) {
        if (!darkenDirection) {
            testColor.l = Math.max(0, testColor.l - 0.02);
        } else {
            testColor.l = Math.min(1, testColor.l + 0.02);
        }

        const candidate = formatOklch(testColor);
        currentRatio = getContrastRatio(background, candidate);
        if (currentRatio >= targetRatio) {
            return candidate;
        }

        if (
            (!darkenDirection && testColor.l <= 0) ||
            (darkenDirection && testColor.l >= 1)
        ) {
            break;
        }
    }

    // Return the extreme if target wasn't reached
    testColor.l = darkenDirection ? 0.05 : 0.98;
    return formatOklch(testColor);
}
