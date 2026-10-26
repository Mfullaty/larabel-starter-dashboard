import { toast } from 'sonner';
import { normalizeToOklch } from './color';
import { COLOR_TOKENS } from './tokens';
import type {
    ColorOverrides,
    ColorToken,
    ThemeOverrides,
    ThemeStoragePayload,
} from './types';

export const THEME_STORAGE_KEY = 'app-theme:v1';

const VALID_TOKEN_SET = new Set<string>(COLOR_TOKENS);
const RADIUS_REGEX = /^(?:\d+(?:\.\d+)?|\.\d+)(rem|px|em)$/i;

/**
 * Validates a color overrides object against the whitelisted token names and valid color formats.
 * Normalizes all valid colors to oklch format.
 */
function sanitizeColorOverrides(raw: unknown): ColorOverrides {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
        return {};
    }

    const sanitized: ColorOverrides = {};
    const record = raw as Record<string, unknown>;

    for (const key of Object.keys(record)) {
        if (!VALID_TOKEN_SET.has(key)) {
            continue;
        }

        const value = record[key];
        if (typeof value !== 'string') {
            continue;
        }

        const normalized = normalizeToOklch(value);
        if (normalized) {
            sanitized[key as ColorToken] = normalized;
        }
    }

    return sanitized;
}

/**
 * Validates radius string.
 */
function sanitizeRadius(raw: unknown): string | undefined {
    if (typeof raw !== 'string') {
        return undefined;
    }
    const trimmed = raw.trim();
    if (RADIUS_REGEX.test(trimmed)) {
        return trimmed;
    }
    return undefined;
}

/**
 * Validates font overrides.
 */
function sanitizeFonts(
    raw: unknown,
): { sans?: string; heading?: string } | undefined {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
        return undefined;
    }

    const record = raw as Record<string, unknown>;
    const fonts: { sans?: string; heading?: string } = {};

    if (
        typeof record.sans === 'string' &&
        record.sans.length < 200 &&
        !/[<>{};\\\r\n]/.test(record.sans)
    ) {
        fonts.sans = record.sans.trim();
    }

    if (
        typeof record.heading === 'string' &&
        record.heading.length < 200 &&
        !/[<>{};\\\r\n]/.test(record.heading)
    ) {
        fonts.heading = record.heading.trim();
    }

    return Object.keys(fonts).length > 0 ? fonts : undefined;
}

/**
 * Migrates and validates raw storage data into ThemeStoragePayload.
 */
export function migrateThemeData(raw: unknown): ThemeStoragePayload | null {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
        return null;
    }

    const record = raw as Record<string, unknown>;

    // Version check or migration hook
    if (record.version !== 1) {
        // If future versions exist, handle migration here.
        // For unversioned or invalid versions, drop or attempt best-effort migration:
    }

    const light = sanitizeColorOverrides(record.light);
    const dark = sanitizeColorOverrides(record.dark);
    const radius = sanitizeRadius(record.radius);
    const fonts = sanitizeFonts(record.fonts);

    const hasAnyOverride =
        Object.keys(light).length > 0 ||
        Object.keys(dark).length > 0 ||
        Boolean(radius) ||
        Boolean(fonts);

    if (!hasAnyOverride && record.version !== 1) {
        return null;
    }

    return {
        version: 1,
        template:
            typeof record.template === 'string' ? record.template : 'default',
        updatedAt:
            typeof record.updatedAt === 'number'
                ? record.updatedAt
                : Date.now(),
        light,
        dark,
        radius,
        fonts,
    };
}

/**
 * Loads the saved theme overrides from localStorage.
 */
export function loadSavedTheme(): ThemeOverrides {
    if (typeof window === 'undefined') {
        return { light: {}, dark: {} };
    }

    try {
        const item = window.localStorage.getItem(THEME_STORAGE_KEY);
        if (!item) {
            return { light: {}, dark: {} };
        }

        const parsed = JSON.parse(item);
        const validated = migrateThemeData(parsed);
        if (!validated) {
            return { light: {}, dark: {} };
        }

        return {
            template: validated.template,
            light: validated.light,
            dark: validated.dark,
            radius: validated.radius,
            fonts: validated.fonts,
        };
    } catch {
        toast.error(
            'Could not load theme from storage (storage may be full or disabled).',
        );
        return { light: {}, dark: {} };
    }
}

/**
 * Saves theme overrides to localStorage.
 */
export function saveTheme(theme: ThemeOverrides): boolean {
    if (typeof window === 'undefined') {
        return false;
    }

    const payload: ThemeStoragePayload = {
        version: 1,
        template:
            theme.template ||
            document.documentElement.dataset?.template ||
            'default',
        updatedAt: Date.now(),
        light: sanitizeColorOverrides(theme.light),
        dark: sanitizeColorOverrides(theme.dark),
        radius: sanitizeRadius(theme.radius),
        fonts: sanitizeFonts(theme.fonts),
    };

    try {
        window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(payload));
        return true;
    } catch {
        toast.error(
            'Could not save theme to storage (storage may be full or disabled). Working in memory.',
        );
        return false;
    }
}

/**
 * Clears saved theme overrides from localStorage.
 */
export function clearSavedTheme(): boolean {
    if (typeof window === 'undefined') {
        return false;
    }

    try {
        window.localStorage.removeItem(THEME_STORAGE_KEY);
        return true;
    } catch {
        toast.error('Could not clear theme from storage.');
        return false;
    }
}

/**
 * Exports theme as a JSON file download.
 */
export function exportThemeAsJson(
    theme: ThemeOverrides,
    filename = 'theme.json',
): void {
    if (typeof window === 'undefined') {
        return;
    }

    const payload: ThemeStoragePayload = {
        version: 1,
        template:
            theme.template ||
            document.documentElement.dataset?.template ||
            'default',
        updatedAt: Date.now(),
        light: sanitizeColorOverrides(theme.light),
        dark: sanitizeColorOverrides(theme.dark),
        radius: sanitizeRadius(theme.radius),
        fonts: sanitizeFonts(theme.fonts),
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

/**
 * Parses and validates raw imported JSON into ThemeOverrides.
 */
export function parseImportedTheme(jsonString: string): {
    success: boolean;
    theme?: ThemeOverrides;
    error?: string;
} {
    try {
        const raw = JSON.parse(jsonString);
        const migrated = migrateThemeData(raw);
        if (!migrated) {
            return {
                success: false,
                error: 'Invalid theme file format. No recognized tokens found.',
            };
        }

        return {
            success: true,
            theme: {
                template: migrated.template,
                light: migrated.light,
                dark: migrated.dark,
                radius: migrated.radius,
                fonts: migrated.fonts,
            },
        };
    } catch {
        return {
            success: false,
            error: 'Failed to parse JSON string.',
        };
    }
}
