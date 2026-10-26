import { useState } from 'react';
import { Check, Copy, Download, FileUp, Import, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getCopyableCss, type RuntimeThemeDefaults } from '@/lib/theme/apply';
import { exportThemeAsJson, parseImportedTheme } from '@/lib/theme/storage';
import type { ThemeOverrides } from '@/lib/theme/types';

interface ImportExportDialogProps {
    draft: ThemeOverrides;
    defaults: RuntimeThemeDefaults | null;
    onImportToDraft: (theme: ThemeOverrides) => void;
}

export function ImportExportDialog({
    draft,
    defaults,
    onImportToDraft,
}: ImportExportDialogProps) {
    const [open, setOpen] = useState(false);
    const [pastedJson, setPastedJson] = useState('');
    const [importedTheme, setImportedTheme] = useState<ThemeOverrides | null>(
        null,
    );
    const [importError, setImportError] = useState<string | null>(null);
    const [copiedCss, setCopiedCss] = useState(false);

    const generatedCss = getCopyableCss(draft, defaults);

    const handleDownloadJson = () => {
        exportThemeAsJson(draft, 'theme.json');
        toast.success('Theme exported as theme.json');
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const content = event.target?.result as string;
            if (content) {
                setPastedJson(content);
                validateInput(content);
            }
        };
        reader.readAsText(file);
    };

    const validateInput = (jsonString: string) => {
        setImportError(null);
        setImportedTheme(null);

        const result = parseImportedTheme(jsonString);
        if (!result.success || !result.theme) {
            setImportError(result.error || 'Invalid theme format.');
            return;
        }

        setImportedTheme(result.theme);
    };

    const handleApplyImport = () => {
        if (!importedTheme) return;
        onImportToDraft(importedTheme);
        toast.success('Theme imported into draft! Click Save to persist.');
        setOpen(false);
        setPastedJson('');
        setImportedTheme(null);
    };

    const handleCopyCss = async () => {
        try {
            await navigator.clipboard.writeText(
                generatedCss || '/* No theme overrides */',
            );
            setCopiedCss(true);
            toast.success('Theme CSS copied to clipboard!');
            setTimeout(() => setCopiedCss(false), 2000);
        } catch {
            toast.error('Could not copy to clipboard.');
        }
    };

    const lightCount = importedTheme
        ? Object.keys(importedTheme.light).length
        : 0;
    const darkCount = importedTheme
        ? Object.keys(importedTheme.dark).length
        : 0;

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button
                    variant="outline"
                    size="sm"
                    className="h-8 gap-1.5 text-xs"
                >
                    <Import className="h-3.5 w-3.5" />
                    <span>Import / Export</span>
                </Button>
            </DialogTrigger>

            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="text-base">
                        Theme Import, Export & CSS
                    </DialogTitle>
                    <DialogDescription className="text-xs">
                        Export your overrides as JSON, import a shared theme
                        file, or copy the compiled CSS rules.
                    </DialogDescription>
                </DialogHeader>

                <Tabs defaultValue="import" className="w-full">
                    <TabsList className="h-9">
                        <TabsTrigger value="import" className="text-xs">
                            Import JSON
                        </TabsTrigger>
                        <TabsTrigger value="export" className="text-xs">
                            Export JSON
                        </TabsTrigger>
                        <TabsTrigger value="css" className="text-xs">
                            Copy CSS
                        </TabsTrigger>
                    </TabsList>

                    {/* Import Tab */}
                    <TabsContent value="import" className="space-y-3 pt-2">
                        <div className="flex flex-col gap-2">
                            <label className="text-xs font-medium">
                                Upload a theme.json file:
                            </label>
                            <div className="flex items-center gap-2">
                                <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-input bg-card px-3 py-1.5 text-xs font-medium shadow-xs hover:bg-muted">
                                    <FileUp className="h-3.5 w-3.5 text-primary" />
                                    <span>Choose JSON File</span>
                                    <input
                                        type="file"
                                        accept=".json,application/json"
                                        onChange={handleFileUpload}
                                        className="sr-only"
                                    />
                                </label>
                                <span className="text-xs text-muted-foreground">
                                    or paste theme JSON below
                                </span>
                            </div>
                        </div>

                        <div className="space-y-1">
                            <textarea
                                value={pastedJson}
                                onChange={(e) => {
                                    setPastedJson(e.target.value);
                                    if (e.target.value.trim()) {
                                        validateInput(e.target.value);
                                    } else {
                                        setImportedTheme(null);
                                        setImportError(null);
                                    }
                                }}
                                placeholder='{"version": 1, "light": { ... }, "dark": { ... }}'
                                rows={6}
                                className="w-full rounded-xl border border-input bg-muted/20 p-2.5 font-mono text-xs focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                            />
                        </div>

                        {importError && (
                            <Alert variant="destructive" className="py-2">
                                <AlertTitle className="text-xs font-semibold">
                                    Import Validation Failed
                                </AlertTitle>
                                <AlertDescription className="text-xs">
                                    {importError}
                                </AlertDescription>
                            </Alert>
                        )}

                        {importedTheme && (
                            <Alert className="border-primary/30 bg-primary/5 py-2">
                                <Sparkles className="h-4 w-4 text-primary" />
                                <AlertTitle className="text-xs font-semibold text-primary">
                                    Valid Theme Detected
                                </AlertTitle>
                                <AlertDescription className="flex items-center gap-2 text-xs">
                                    <Badge
                                        variant="secondary"
                                        className="text-[10px]"
                                    >
                                        {lightCount} Light Overrides
                                    </Badge>
                                    <Badge
                                        variant="secondary"
                                        className="text-[10px]"
                                    >
                                        {darkCount} Dark Overrides
                                    </Badge>
                                    {importedTheme.radius && (
                                        <Badge
                                            variant="secondary"
                                            className="text-[10px]"
                                        >
                                            radius: {importedTheme.radius}
                                        </Badge>
                                    )}
                                </AlertDescription>
                            </Alert>
                        )}

                        <div className="flex justify-end pt-2">
                            <Button
                                size="sm"
                                disabled={!importedTheme}
                                onClick={handleApplyImport}
                                className="h-8 gap-1.5 text-xs"
                            >
                                <Check className="h-3.5 w-3.5" />
                                <span>Apply to Draft</span>
                            </Button>
                        </div>
                    </TabsContent>

                    {/* Export Tab */}
                    <TabsContent value="export" className="space-y-3 pt-2">
                        <p className="text-xs text-muted-foreground">
                            Download the current theme overrides as a JSON file
                            to share across team members or backups.
                        </p>

                        <div className="max-h-48 overflow-y-auto rounded-xl border border-border bg-muted/30 p-3 font-mono text-xs">
                            <pre>
                                {JSON.stringify(
                                    {
                                        version: 1,
                                        updatedAt: Date.now(),
                                        light: draft.light,
                                        dark: draft.dark,
                                        radius: draft.radius,
                                        fonts: draft.fonts,
                                    },
                                    null,
                                    2,
                                )}
                            </pre>
                        </div>

                        <div className="flex justify-end pt-2">
                            <Button
                                size="sm"
                                onClick={handleDownloadJson}
                                className="h-8 gap-1.5 text-xs"
                            >
                                <Download className="h-3.5 w-3.5" />
                                <span>Download theme.json</span>
                            </Button>
                        </div>
                    </TabsContent>

                    {/* Copy CSS Tab */}
                    <TabsContent value="css" className="space-y-3 pt-2">
                        <p className="text-xs text-muted-foreground">
                            Ready-to-paste CSS block. You can paste this into{' '}
                            <code className="rounded-sm bg-muted px-1 py-0.5 text-[11px]">
                                resources/css/app.css
                            </code>{' '}
                            to bake these overrides into the default build.
                        </p>

                        <div className="max-h-56 overflow-y-auto rounded-xl border border-border bg-muted/30 p-3 font-mono text-xs">
                            <pre className="text-foreground">
                                {generatedCss ||
                                    '/* No overrides differ from app.css defaults */'}
                            </pre>
                        </div>

                        <div className="flex justify-end pt-2">
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={handleCopyCss}
                                className="h-8 gap-1.5 text-xs"
                            >
                                {copiedCss ? (
                                    <>
                                        <Check className="h-3.5 w-3.5 text-primary" />
                                        <span>Copied!</span>
                                    </>
                                ) : (
                                    <>
                                        <Copy className="h-3.5 w-3.5" />
                                        <span>Copy CSS Block</span>
                                    </>
                                )}
                            </Button>
                        </div>
                    </TabsContent>
                </Tabs>

                <DialogFooter className="border-t pt-3">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setOpen(false)}
                        className="text-xs"
                    >
                        Close
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
