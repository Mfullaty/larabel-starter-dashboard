import { useEffect, useSyncExternalStore } from 'react';
import { useAppearance } from './use-appearance';
import { initThemeStore, themeStore } from '@/lib/theme/store';
import { DEFAULT_RADIUS } from '@/lib/theme/tokens';
import type { ColorToken, ThemeMode, ThemeOverrides } from '@/lib/theme/types';

export function useThemeEditor() {
    const { resolvedAppearance } = useAppearance();

    const state = useSyncExternalStore(
        (cb) => themeStore.subscribe(cb),
        () => themeStore.getSnapshot(),
        () => themeStore.getServerSnapshot(),
    );

    // Initialize the store on client mount
    useEffect(() => {
        initThemeStore(resolvedAppearance);
    }, [resolvedAppearance]);

    // Keyboard shortcuts for Undo (Ctrl/Cmd + Z) and Redo (Ctrl/Cmd + Shift + Z or Ctrl/Cmd + Y)
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            const isModifier = e.metaKey || e.ctrlKey;
            if (!isModifier) return;

            const target = e.target as HTMLElement | null;
            // Don't intercept native input undo when user is typing in a text field
            if (
                target &&
                (target.tagName === 'INPUT' ||
                    target.tagName === 'TEXTAREA' ||
                    target.isContentEditable)
            ) {
                return;
            }

            if (e.key.toLowerCase() === 'z') {
                if (e.shiftKey) {
                    if (state.canRedo) {
                        e.preventDefault();
                        themeStore.redo();
                    }
                } else {
                    if (state.canUndo) {
                        e.preventDefault();
                        themeStore.undo();
                    }
                }
            } else if (e.key.toLowerCase() === 'y') {
                if (state.canRedo) {
                    e.preventDefault();
                    themeStore.redo();
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [state.canUndo, state.canRedo]);

    const mode = state.editingMode;

    const getTokenDefaultValue = (
        token: ColorToken,
        forMode: ThemeMode = mode,
    ): string => {
        return state.defaults?.[forMode]?.[token] || '';
    };

    const getTokenEffectiveValue = (
        token: ColorToken,
        forMode: ThemeMode = mode,
    ): string => {
        const override = state.draft[forMode][token];
        if (override) {
            return override;
        }
        return getTokenDefaultValue(token, forMode);
    };

    const isTokenModified = (
        token: ColorToken,
        forMode: ThemeMode = mode,
    ): boolean => {
        const val = state.draft[forMode][token];
        if (!val) return false;
        const defaultVal = getTokenDefaultValue(token, forMode);
        return val.trim() !== defaultVal.trim();
    };

    const effectiveRadius =
        state.draft.radius || state.defaults?.radius || DEFAULT_RADIUS;
    const isRadiusModified =
        Boolean(state.draft.radius) &&
        state.draft.radius?.trim() !==
            (state.defaults?.radius || DEFAULT_RADIUS).trim();

    return {
        ...state,
        mode,
        effectiveRadius,
        isRadiusModified,
        setEditingMode: (newMode: ThemeMode) =>
            themeStore.setEditingMode(newMode),
        setTokenValue: (token: ColorToken, val: string, isContinuous = false) =>
            themeStore.setTokenValue(mode, token, val, isContinuous),
        resetTokenValue: (token: ColorToken) =>
            themeStore.resetTokenValue(mode, token),
        setRadius: (radius: string, isContinuous = false) =>
            themeStore.setRadius(radius, isContinuous),
        setFont: (type: 'sans' | 'heading', fontValue?: string) =>
            themeStore.setFont(type, fontValue),
        startContinuousEdit: () => themeStore.startContinuousEdit(),
        endContinuousEdit: () => themeStore.endContinuousEdit(),
        loadPreset: (presetId: string, theme: ThemeOverrides) =>
            themeStore.loadPreset(presetId, theme),
        importTheme: (theme: ThemeOverrides) => themeStore.importTheme(theme),
        undo: () => themeStore.undo(),
        redo: () => themeStore.redo(),
        save: () => themeStore.save(),
        discard: () => themeStore.discard(),
        resetToDefault: () => themeStore.resetToDefault(),
        resetAndSave: () => themeStore.resetAndSave(),
        revertLiveThemeToSaved: () => themeStore.revertLiveThemeToSaved(),
        getTokenDefaultValue,
        getTokenEffectiveValue,
        isTokenModified,
    };
}
