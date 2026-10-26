import { router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { update } from '@/routes/template';
import { cn } from '@/lib/utils';
import { useTemplate } from './provider';

export function TemplateSelector() {
    const {
        template,
        savedSlug,
        manifest,
        canManage,
        loading,
        preview,
        discard,
    } = useTemplate();
    const { templateUpdatedAt } = usePage().props;
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const changed = template.slug !== savedSlug;
    const save = () => {
        setSaving(true);
        setError('');
        router.put(
            update().url,
            { template: template.slug, expected_updated_at: templateUpdatedAt },
            {
                preserveScroll: true,
                onError: (errors) =>
                    setError(
                        errors.template ||
                            'The design could not be saved. Please try again.',
                    ),
                onFinish: () => setSaving(false),
            },
        );
    };
    return (
        <section aria-labelledby="template-heading" className="space-y-4">
            <div>
                <h2 id="template-heading" className="text-lg font-semibold">
                    Template
                </h2>
                <p className="text-sm text-muted-foreground">
                    {canManage
                        ? 'Choose the design everyone uses. Preview it here before saving.'
                        : 'The current app-wide design is selected by an authorized user.'}
                </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
                {manifest.map((item) => (
                    <button
                        type="button"
                        key={item.slug}
                        disabled={!canManage || loading || saving}
                        aria-pressed={template.slug === item.slug}
                        onClick={() => void preview(item.slug)}
                        className={cn(
                            'space-y-3 rounded-xl border border-border p-4 text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:cursor-default',
                            template.slug === item.slug &&
                                'border-primary ring-1 ring-primary',
                        )}
                    >
                        <div
                            aria-hidden="true"
                            className="flex h-24 overflow-hidden rounded-md border border-border"
                            style={{ backgroundColor: item.preview.background }}
                        >
                            <div
                                className="w-1/4"
                                style={{
                                    backgroundColor: item.preview.primary,
                                }}
                            />
                            <div className="m-3 flex-1 space-y-2">
                                <div
                                    className="h-2 w-2/3 rounded-sm"
                                    style={{
                                        backgroundColor: item.preview.primary,
                                    }}
                                />
                                <div
                                    className="h-8 rounded-md"
                                    style={{
                                        backgroundColor: item.preview.accent,
                                    }}
                                />
                            </div>
                        </div>
                        <div>
                            <span className="font-medium">{item.label}</span>
                            {savedSlug === item.slug && (
                                <span className="ml-2 text-xs text-muted-foreground">
                                    Current
                                </span>
                            )}
                            <p className="mt-1 text-xs text-muted-foreground">
                                {item.description}
                            </p>
                        </div>
                    </button>
                ))}
            </div>
            {error && (
                <p role="alert" className="text-sm text-destructive">
                    {error}
                </p>
            )}
            {loading && (
                <p role="status" className="text-sm text-muted-foreground">
                    Loading design…
                </p>
            )}
            {canManage && changed && (
                <div className="flex gap-2">
                    <Button
                        type="button"
                        disabled={loading || saving}
                        onClick={save}
                    >
                        {saving ? 'Saving…' : 'Save for everyone'}
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        disabled={loading || saving}
                        onClick={() => void discard()}
                    >
                        Discard template preview
                    </Button>
                </div>
            )}
        </section>
    );
}
