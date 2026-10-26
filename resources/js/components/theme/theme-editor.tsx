import { useEffect, useState } from 'react';
import { Moon, Palette, Search, Sun, X } from 'lucide-react';
import { AppFullScreenButton } from '@/components/app-full-screen-button';
import { Accordion } from '@/components/ui/accordion';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ActionsBar } from './actions-bar';
import { PresetPicker } from './preset-picker';
import { RadiusControl } from './radius-control';
import { TokenGroup } from './token-group';
import { useAppearance } from '@/hooks/use-appearance';
import { useThemeEditor } from '@/hooks/use-theme-editor';
import { themeStore } from '@/lib/theme/store';
import { TOKEN_GROUPS } from '@/lib/theme/tokens';
import type { ColorToken } from '@/lib/theme/types';
import { cn } from '@/lib/utils';

export function ThemeEditor() {
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const {
        initialized,
        defaults,
        saved,
        draft,
        mode,
        activePresetId,
        isDirty,
        canUndo,
        canRedo,
        effectiveRadius,
        isRadiusModified,
        setTokenValue,
        resetTokenValue,
        setRadius,
        startContinuousEdit,
        endContinuousEdit,
        loadPreset,
        importTheme,
        undo,
        redo,
        save,
        discard,
        resetToDefault,
        resetAndSave,
        getTokenDefaultValue,
        getTokenEffectiveValue,
        isTokenModified,
    } = useThemeEditor();

    useEffect(() => {
        themeStore.setEditingMode(resolvedAppearance);
    }, [resolvedAppearance]);

    const [searchQuery, setSearchQuery] = useState('');
    const [accordionValue, setAccordionValue] = useState<string[]>([
        'surface',
        'brand',
    ]);

    const handleFixContrast = (fgToken: ColorToken, newForeground: string) => {
        setTokenValue(fgToken, newForeground, false);
    };

    if (!initialized) {
        return (
            <Card className="flex h-64 items-center justify-center p-6">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Palette className="h-4 w-4 animate-spin" />
                    <span>Loading theme definitions...</span>
                </div>
            </Card>
        );
    }

    return (
        <section aria-labelledby="theme-editor-heading" className="space-y-6">
            {/* Header with Mode Switch */}
            <div className="flex flex-col gap-4 border-b pb-4">
                <div>
                    <h2
                        id="theme-editor-heading"
                        className="text-lg font-semibold tracking-tight"
                    >
                        Theme Customizer
                    </h2>
                    <p className="text-xs text-muted-foreground">
                        Changes apply to this app layout immediately. Save to
                        keep them, or discard to restore your saved theme.
                    </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <AppFullScreenButton />
                    {/* Editing mode also changes the app appearance */}
                    <div className="flex items-center gap-1.5 self-start rounded-xl border border-border bg-muted/40 p-1 text-xs">
                        <span className="px-2 text-[11px] font-medium text-muted-foreground">
                            Editing Mode:
                        </span>
                        <button
                            type="button"
                            onClick={() => updateAppearance('light')}
                            aria-pressed={mode === 'light'}
                            className={cn(
                                'flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-medium transition',
                                mode === 'light'
                                    ? 'bg-background text-foreground shadow-xs'
                                    : 'text-muted-foreground hover:text-foreground',
                            )}
                        >
                            <Sun className="h-3.5 w-3.5" />
                            <span>Light</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => updateAppearance('dark')}
                            aria-pressed={mode === 'dark'}
                            className={cn(
                                'flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-medium transition',
                                mode === 'dark'
                                    ? 'bg-background text-foreground shadow-xs'
                                    : 'text-muted-foreground hover:text-foreground',
                            )}
                        >
                            <Moon className="h-3.5 w-3.5" />
                            <span>Dark</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Presets Row */}
            <PresetPicker
                activePresetId={activePresetId}
                onSelectPreset={loadPreset}
            />

            <div className="@container min-w-0 space-y-5">
                {/* Radius Slider Card */}
                <RadiusControl
                    value={draft.radius || effectiveRadius}
                    defaultValue={defaults?.radius}
                    isModified={isRadiusModified}
                    onChange={setRadius}
                    onReset={() => setRadius(defaults?.radius || '0.625rem')}
                    onStartDrag={startContinuousEdit}
                    onEndDrag={endContinuousEdit}
                />

                {/* Search & Filter Tokens */}
                <div className="relative">
                    <Search className="absolute top-2.5 left-3 h-3.5 w-3.5 text-muted-foreground" />
                    <Input
                        placeholder="Filter tokens by name (e.g. primary, card, border)..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="h-9 pr-8 pl-9 text-xs"
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            aria-label="Clear token filter"
                            onClick={() => setSearchQuery('')}
                            className="absolute top-2.5 right-2.5 text-muted-foreground hover:text-foreground"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    )}
                </div>

                {/* Token Groups Accordion */}
                <Accordion
                    type="multiple"
                    value={
                        searchQuery
                            ? TOKEN_GROUPS.map((g) => g.id)
                            : accordionValue
                    }
                    onValueChange={setAccordionValue}
                    className="rounded-2xl border border-border bg-card shadow-xs"
                >
                    {TOKEN_GROUPS.map((group) => (
                        <TokenGroup
                            key={group.id}
                            group={group}
                            mode={mode}
                            searchQuery={searchQuery}
                            getTokenEffectiveValue={getTokenEffectiveValue}
                            getTokenDefaultValue={getTokenDefaultValue}
                            isTokenModified={isTokenModified}
                            onTokenChange={setTokenValue}
                            onTokenReset={resetTokenValue}
                            onStartDrag={startContinuousEdit}
                            onEndDrag={endContinuousEdit}
                            onFixContrast={handleFixContrast}
                        />
                    ))}
                </Accordion>
            </div>

            {/* Bottom Actions Bar */}
            <ActionsBar
                isDirty={isDirty}
                canUndo={canUndo}
                canRedo={canRedo}
                draft={draft}
                saved={saved}
                defaults={defaults}
                onSave={save}
                onDiscard={discard}
                onResetToDefault={resetToDefault}
                onResetAndSave={resetAndSave}
                onUndo={undo}
                onRedo={redo}
                onImportToDraft={importTheme}
            />
        </section>
    );
}
