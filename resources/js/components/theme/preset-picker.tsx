import { Check } from 'lucide-react';
import { THEME_PRESETS } from '@/lib/theme/presets';
import type { ThemeOverrides } from '@/lib/theme/types';
import { cn } from '@/lib/utils';

interface PresetPickerProps {
    activePresetId: string | null;
    onSelectPreset: (presetId: string, theme: ThemeOverrides) => void;
}

export function PresetPicker({
    activePresetId,
    onSelectPreset,
}: PresetPickerProps) {
    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">Theme Presets</span>
                <span className="text-xs text-muted-foreground">
                    Loads into draft (Save to apply permanently)
                </span>
            </div>

            <div className="grid grid-cols-[repeat(auto-fit,minmax(8rem,1fr))] gap-2.5">
                {THEME_PRESETS.map((preset) => {
                    const isActive = activePresetId === preset.id;

                    return (
                        <button
                            key={preset.id}
                            type="button"
                            onClick={() =>
                                onSelectPreset(preset.id, preset.theme)
                            }
                            className={cn(
                                'relative flex flex-col items-start rounded-xl border p-2.5 text-left transition-all hover:border-primary/50 hover:shadow-xs focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                                isActive
                                    ? 'border-primary bg-primary/5 shadow-xs ring-1 ring-primary'
                                    : 'border-border bg-card/60 hover:bg-card',
                            )}
                        >
                            {/* Color preview bar */}
                            <div className="flex h-5 w-full items-center gap-1 rounded-md border p-0.5 shadow-inner">
                                <span
                                    className="h-full flex-1 rounded-xs"
                                    style={{
                                        backgroundColor: preset.preview.primary,
                                    }}
                                    title="Primary"
                                />
                                <span
                                    className="h-full flex-1 rounded-xs"
                                    style={{
                                        backgroundColor: preset.preview.accent,
                                    }}
                                    title="Accent"
                                />
                                <span
                                    className="h-full flex-1 rounded-xs border border-border/40"
                                    style={{
                                        backgroundColor:
                                            preset.preview.background,
                                    }}
                                    title="Background"
                                />
                            </div>

                            <div className="mt-2 flex w-full items-center justify-between">
                                <span className="truncate text-xs font-medium">
                                    {preset.label}
                                </span>
                                {isActive && (
                                    <Check className="h-3.5 w-3.5 shrink-0 text-primary" />
                                )}
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
