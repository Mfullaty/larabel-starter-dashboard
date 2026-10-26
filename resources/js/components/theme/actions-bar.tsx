import { useState } from 'react';
import {
    Check,
    Copy,
    Redo2,
    RotateCcw,
    Save,
    Trash2,
    Undo2,
} from 'lucide-react';
import { toast } from 'sonner';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { ImportExportDialog } from './import-export-dialog';
import { getCopyableCss, type RuntimeThemeDefaults } from '@/lib/theme/apply';
import type { ThemeOverrides } from '@/lib/theme/types';

interface ActionsBarProps {
    isDirty: boolean;
    canUndo: boolean;
    canRedo: boolean;
    draft: ThemeOverrides;
    saved: ThemeOverrides;
    defaults: RuntimeThemeDefaults | null;
    onSave: () => boolean;
    onDiscard: () => void;
    onResetToDefault: () => void;
    onResetAndSave: () => boolean;
    onUndo: () => void;
    onRedo: () => void;
    onImportToDraft: (theme: ThemeOverrides) => void;
}

export function ActionsBar({
    isDirty,
    canUndo,
    canRedo,
    draft,
    saved,
    defaults,
    onSave,
    onDiscard,
    onResetToDefault,
    onResetAndSave,
    onUndo,
    onRedo,
    onImportToDraft,
}: ActionsBarProps) {
    const [copiedCss, setCopiedCss] = useState(false);

    const hasAnyDraftOverrides =
        Object.keys(draft.light).length > 0 ||
        Object.keys(draft.dark).length > 0 ||
        Boolean(draft.radius) ||
        Boolean(draft.fonts?.sans || draft.fonts?.heading);

    const hasAnySavedOverrides =
        Object.keys(saved.light).length > 0 ||
        Object.keys(saved.dark).length > 0 ||
        Boolean(saved.radius) ||
        Boolean(saved.fonts?.sans || saved.fonts?.heading);

    const isResetDisabled = !hasAnyDraftOverrides && !hasAnySavedOverrides;

    const handleCopyCss = async () => {
        try {
            const css = getCopyableCss(draft, defaults);
            await navigator.clipboard.writeText(
                css || '/* No theme overrides */',
            );
            setCopiedCss(true);
            toast.success('Theme CSS copied to clipboard!');
            setTimeout(() => setCopiedCss(false), 2000);
        } catch {
            toast.error('Failed to copy to clipboard.');
        }
    };

    return (
        <aside
            aria-label="Theme editor action bar"
            className="sticky bottom-4 z-40 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card/95 p-3 shadow-xl backdrop-blur-md"
        >
            {/* Left: History & Status */}
            <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 border-r pr-2">
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={!canUndo}
                                onClick={onUndo}
                                aria-label="Undo theme edit"
                                className="h-8 w-8 p-0"
                            >
                                <Undo2 className="h-4 w-4" />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent side="top">
                            <p className="text-xs">Undo (Ctrl/Cmd + Z)</p>
                        </TooltipContent>
                    </Tooltip>

                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={!canRedo}
                                onClick={onRedo}
                                aria-label="Redo theme edit"
                                className="h-8 w-8 p-0"
                            >
                                <Redo2 className="h-4 w-4" />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent side="top">
                            <p className="text-xs">
                                Redo (Ctrl/Cmd + Shift + Z)
                            </p>
                        </TooltipContent>
                    </Tooltip>
                </div>

                {isDirty ? (
                    <Badge
                        variant="secondary"
                        className="h-6 gap-1.5 bg-primary/10 text-primary"
                    >
                        <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                        <span className="text-xs font-medium">
                            Unsaved changes
                        </span>
                    </Badge>
                ) : (
                    <Badge
                        variant="outline"
                        className="h-6 text-xs text-muted-foreground"
                    >
                        All changes saved
                    </Badge>
                )}
            </div>

            {/* Center / Right tools: Import/Export & Copy CSS */}
            <div className="flex items-center gap-2">
                <ImportExportDialog
                    draft={draft}
                    defaults={defaults}
                    onImportToDraft={onImportToDraft}
                />

                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleCopyCss}
                            aria-label="Copy compiled theme CSS block"
                            className="h-8 gap-1.5 text-xs"
                        >
                            {copiedCss ? (
                                <Check className="h-3.5 w-3.5 text-primary" />
                            ) : (
                                <Copy className="h-3.5 w-3.5" />
                            )}
                            <span className="hidden sm:inline">Copy CSS</span>
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent side="top">
                        <p className="text-xs">
                            Copy compiled CSS block for app.css
                        </p>
                    </TooltipContent>
                </Tooltip>

                {/* Reset to Default AlertDialog */}
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={isResetDisabled}
                            aria-label="Reset overrides to template defaults"
                            className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
                        >
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">
                                Reset to template
                            </span>
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>
                                Reset to Template?
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                                Clear your colour, font and radius overrides to
                                use the current template defaults.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter className="gap-2 sm:justify-end">
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                                variant="outline"
                                onClick={() => {
                                    onResetToDefault();
                                    toast.info(
                                        'Draft reset to defaults. Click Save to persist.',
                                    );
                                }}
                            >
                                Reset Draft Only
                            </AlertDialogAction>
                            <AlertDialogAction
                                variant="destructive"
                                onClick={() => {
                                    if (onResetAndSave()) {
                                        toast.success(
                                            'Theme reset to defaults and saved.',
                                        );
                                    }
                                }}
                            >
                                <Trash2 className="mr-1 h-3.5 w-3.5" />
                                Reset & Save
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>

                {/* Discard changes */}
                {isDirty && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                            onDiscard();
                            toast.info('Unsaved changes discarded.');
                        }}
                        aria-label="Discard unsaved changes"
                        className="h-8 text-xs text-muted-foreground hover:text-destructive"
                    >
                        Discard
                    </Button>
                )}

                {/* Save button */}
                <Button
                    type="button"
                    size="sm"
                    disabled={!isDirty}
                    onClick={() => {
                        if (onSave()) {
                            toast.success('Theme successfully saved!');
                        }
                    }}
                    aria-label="Save theme overrides"
                    className="h-8 gap-1.5 text-xs font-medium shadow-xs"
                >
                    <Save className="h-3.5 w-3.5" />
                    <span>Save Theme</span>
                </Button>
            </div>
        </aside>
    );
}
