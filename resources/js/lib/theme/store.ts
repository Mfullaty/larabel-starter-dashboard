import {
    applyTheme,
    readRuntimeDefaults,
    type RuntimeThemeDefaults,
} from './apply';
import {
    clearSavedTheme,
    loadSavedTheme,
    saveTheme,
    THEME_STORAGE_KEY,
} from './storage';
import { DEFAULT_RADIUS } from './tokens';
import type { ColorToken, ThemeMode, ThemeOverrides } from './types';

export interface ThemeStoreState {
    initialized: boolean;
    defaults: RuntimeThemeDefaults | null;
    saved: ThemeOverrides;
    draft: ThemeOverrides;
    editingMode: ThemeMode;
    activePresetId: string | null;
    canUndo: boolean;
    canRedo: boolean;
    isDirty: boolean;
}

const MAX_HISTORY = 50;

function cloneTheme(theme: ThemeOverrides): ThemeOverrides {
    return {
        template: theme.template,
        light: { ...theme.light },
        dark: { ...theme.dark },
        radius: theme.radius,
        fonts: theme.fonts ? { ...theme.fonts } : undefined,
    };
}

function areThemesEqual(a: ThemeOverrides, b: ThemeOverrides): boolean {
    const aLightKeys = Object.keys(a.light);
    const bLightKeys = Object.keys(b.light);
    if (aLightKeys.length !== bLightKeys.length) return false;
    for (const k of aLightKeys) {
        if (a.light[k as ColorToken] !== b.light[k as ColorToken]) return false;
    }

    const aDarkKeys = Object.keys(a.dark);
    const bDarkKeys = Object.keys(b.dark);
    if (aDarkKeys.length !== bDarkKeys.length) return false;
    for (const k of aDarkKeys) {
        if (a.dark[k as ColorToken] !== b.dark[k as ColorToken]) return false;
    }

    if ((a.template || 'default') !== (b.template || 'default')) return false;
    if ((a.radius || '') !== (b.radius || '')) return false;

    const aSans = a.fonts?.sans || '';
    const bSans = b.fonts?.sans || '';
    if (aSans !== bSans) return false;

    const aHeading = a.fonts?.heading || '';
    const bHeading = b.fonts?.heading || '';
    if (aHeading !== bHeading) return false;

    return true;
}

// Server snapshot for SSR hydration consistency
const SERVER_SNAPSHOT: ThemeStoreState = {
    initialized: false,
    defaults: null,
    saved: { light: {}, dark: {} },
    draft: { light: {}, dark: {} },
    editingMode: 'light',
    activePresetId: null,
    canUndo: false,
    canRedo: false,
    isDirty: false,
};

let currentState: ThemeStoreState = { ...SERVER_SNAPSHOT };
const pastHistory: ThemeOverrides[] = [];
let futureHistory: ThemeOverrides[] = [];
let isContinuousDragging = false;
let dragOriginDraft: ThemeOverrides | null = null;

const listeners = new Set<() => void>();

function notify(): void {
    listeners.forEach((listener) => listener());
}

function updateState(partial: Partial<ThemeStoreState>): void {
    const nextSaved = partial.saved ?? currentState.saved;
    const nextDraft = partial.draft ?? currentState.draft;
    const isDirty = !areThemesEqual(nextDraft, nextSaved);

    currentState = {
        ...currentState,
        ...partial,
        saved: nextSaved,
        draft: nextDraft,
        isDirty,
        canUndo: pastHistory.length > 0,
        canRedo: futureHistory.length > 0,
    };

    notify();
}

/**
 * Initializes the store on the client side.
 */
export function initThemeStore(initialMode: ThemeMode = 'light'): void {
    if (typeof window === 'undefined' || currentState.initialized) {
        return;
    }

    const defaults = readRuntimeDefaults();
    const saved = loadSavedTheme();
    const draft = cloneTheme(saved);

    // Apply saved overrides immediately on mount
    const matchesTemplate =
        (saved.template || 'default') ===
        (document.documentElement.dataset?.template || 'default');
    applyTheme(
        matchesTemplate ? saved : { light: {}, dark: {} },
        defaults,
        true,
    );

    currentState = {
        initialized: true,
        defaults,
        saved,
        draft,
        editingMode: initialMode,
        activePresetId: null,
        canUndo: false,
        canRedo: false,
        isDirty: false,
    };

    // Cross-tab sync listener
    window.addEventListener('storage', (event) => {
        if (event.key === THEME_STORAGE_KEY) {
            const nextSaved = loadSavedTheme();
            if (!currentState.isDirty) {
                const nextDraft = cloneTheme(nextSaved);
                const matches =
                    (nextDraft.template || 'default') ===
                    (document.documentElement.dataset?.template || 'default');
                applyTheme(
                    matches ? nextDraft : { light: {}, dark: {} },
                    currentState.defaults,
                );
                pastHistory.length = 0;
                futureHistory.length = 0;
                updateState({ saved: nextSaved, draft: nextDraft });
            } else {
                updateState({ saved: nextSaved });
            }
        }
    });

    notify();
}

function pushHistoryEntry(snapshot: ThemeOverrides): void {
    pastHistory.push(cloneTheme(snapshot));
    if (pastHistory.length > MAX_HISTORY) {
        pastHistory.shift();
    }
    futureHistory = [];
}

export const themeStore = {
    rebaseTemplate(): void {
        const defaults = readRuntimeDefaults();
        updateState({ defaults });
        const matches =
            (currentState.draft.template || 'default') ===
            (document.documentElement.dataset?.template || 'default');
        applyTheme(
            matches ? currentState.draft : { light: {}, dark: {} },
            defaults,
            true,
        );
    },

    attachTemplate(slug: string): void {
        updateState({
            draft: { ...cloneTheme(currentState.draft), template: slug },
            saved: { ...cloneTheme(currentState.saved), template: slug },
        });
    },

    getSnapshot(): ThemeStoreState {
        return currentState;
    },

    getServerSnapshot(): ThemeStoreState {
        return SERVER_SNAPSHOT;
    },

    subscribe(listener: () => void): () => void {
        listeners.add(listener);
        return () => listeners.delete(listener);
    },

    setEditingMode(mode: ThemeMode): void {
        updateState({ editingMode: mode });
    },

    startContinuousEdit(): void {
        if (!isContinuousDragging) {
            isContinuousDragging = true;
            dragOriginDraft = cloneTheme(currentState.draft);
        }
    },

    endContinuousEdit(): void {
        if (isContinuousDragging) {
            if (
                dragOriginDraft &&
                !areThemesEqual(dragOriginDraft, currentState.draft)
            ) {
                pushHistoryEntry(dragOriginDraft);
            }
            isContinuousDragging = false;
            dragOriginDraft = null;
            updateState({});
        }
    },

    setTokenValue(
        mode: ThemeMode,
        token: ColorToken,
        value: string,
        isContinuous = false,
    ): void {
        if (!isContinuous && !isContinuousDragging) {
            pushHistoryEntry(currentState.draft);
        }

        const nextDraft = cloneTheme(currentState.draft);
        const defaults = currentState.defaults;
        const defaultVal = defaults ? defaults[mode][token] : undefined;

        // If value matches default, remove override
        if (defaultVal && value.trim() === defaultVal.trim()) {
            delete nextDraft[mode][token];
        } else {
            nextDraft[mode][token] = value;
        }

        applyTheme(nextDraft, currentState.defaults, false);
        updateState({ draft: nextDraft, activePresetId: null });
    },

    resetTokenValue(mode: ThemeMode, token: ColorToken): void {
        pushHistoryEntry(currentState.draft);

        const nextDraft = cloneTheme(currentState.draft);
        delete nextDraft[mode][token];

        applyTheme(nextDraft, currentState.defaults, false);
        updateState({ draft: nextDraft, activePresetId: null });
    },

    setRadius(radius: string, isContinuous = false): void {
        if (!isContinuous && !isContinuousDragging) {
            pushHistoryEntry(currentState.draft);
        }

        const nextDraft = cloneTheme(currentState.draft);
        const defaults = currentState.defaults;
        const defaultRadius = defaults?.radius || DEFAULT_RADIUS;

        if (radius.trim() === defaultRadius.trim()) {
            delete nextDraft.radius;
        } else {
            nextDraft.radius = radius;
        }

        applyTheme(nextDraft, currentState.defaults, false);
        updateState({ draft: nextDraft, activePresetId: null });
    },

    setFont(type: 'sans' | 'heading', fontValue?: string): void {
        pushHistoryEntry(currentState.draft);

        const nextDraft = cloneTheme(currentState.draft);
        if (!nextDraft.fonts) {
            nextDraft.fonts = {};
        }

        if (!fontValue) {
            delete nextDraft.fonts[type];
            if (Object.keys(nextDraft.fonts).length === 0) {
                delete nextDraft.fonts;
            }
        } else {
            nextDraft.fonts[type] = fontValue;
        }

        applyTheme(nextDraft, currentState.defaults, true);
        updateState({ draft: nextDraft });
    },

    loadPreset(presetId: string, theme: ThemeOverrides): void {
        pushHistoryEntry(currentState.draft);

        const nextDraft = {
            ...cloneTheme(theme),
            template: document.documentElement.dataset?.template || 'default',
        };
        applyTheme(nextDraft, currentState.defaults, true);
        updateState({ draft: nextDraft, activePresetId: presetId });
    },

    importTheme(theme: ThemeOverrides): void {
        pushHistoryEntry(currentState.draft);

        const nextDraft = cloneTheme(theme);
        applyTheme(nextDraft, currentState.defaults, true);
        updateState({ draft: nextDraft, activePresetId: null });
    },

    undo(): void {
        if (pastHistory.length === 0) return;

        const previous = pastHistory.pop()!;
        futureHistory.push(cloneTheme(currentState.draft));

        applyTheme(previous, currentState.defaults, true);
        updateState({ draft: previous, activePresetId: null });
    },

    redo(): void {
        if (futureHistory.length === 0) return;

        const next = futureHistory.pop()!;
        pastHistory.push(cloneTheme(currentState.draft));

        applyTheme(next, currentState.defaults, true);
        updateState({ draft: next, activePresetId: null });
    },

    save(): boolean {
        const success = saveTheme(currentState.draft);
        if (success) {
            pastHistory.length = 0;
            futureHistory.length = 0;
            updateState({ saved: cloneTheme(currentState.draft) });
        }
        return success;
    },

    discard(): void {
        const restored = cloneTheme(currentState.saved);
        pastHistory.length = 0;
        futureHistory.length = 0;
        applyTheme(restored, currentState.defaults, true);
        updateState({ draft: restored, activePresetId: null });
    },

    resetToDefault(): void {
        pushHistoryEntry(currentState.draft);

        const emptyTheme: ThemeOverrides = {
            template: document.documentElement.dataset?.template || 'default',
            light: {},
            dark: {},
        };

        applyTheme(emptyTheme, currentState.defaults, true);
        updateState({ draft: emptyTheme, activePresetId: 'default' });
    },

    resetAndSave(): boolean {
        if (!clearSavedTheme()) return false;
        pastHistory.length = 0;
        futureHistory.length = 0;

        const emptyTheme: ThemeOverrides = {
            template: document.documentElement.dataset?.template || 'default',
            light: {},
            dark: {},
        };

        applyTheme(emptyTheme, currentState.defaults, true);
        updateState({
            saved: cloneTheme(emptyTheme),
            draft: cloneTheme(emptyTheme),
            activePresetId: 'default',
        });

        return true;
    },

    revertLiveThemeToSaved(): void {
        applyTheme(currentState.saved, currentState.defaults, true);
    },
};
