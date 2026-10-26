import { Head } from '@inertiajs/react';
import { SidebarProvider } from '@/components/ui/sidebar';
import { SLOT_NAMES, type SlotName } from '@/templates/contract';
import { getLoadedTemplate } from '@/templates/registry';
import { TemplateScope, useTemplate } from '@/templates/provider';
import { TemplateSlot, slot } from '@/templates/slot';
import baseCss from '../../../css/app.css?raw';

const baseTokens = Object.fromEntries(
    [
        ...(baseCss.match(/:root\s*\{([^}]+)\}/)?.[1] || '').matchAll(
            /(--[\w-]+):\s*([^;]+);/g,
        ),
    ].map((match) => [match[1], match[2].trim()]),
);
function Sample({ name }: { name: SlotName }) {
    const {
        kit: { PageHeader, PageSection, EmptyState, StatCard },
    } = useTemplate();
    return (
        <TemplateSlot
            name={name}
            title="Sample page"
            description="Template gallery"
            breadcrumbs={[{ title: 'Sample', href: '#' }]}
        >
            <PageSection>
                <PageHeader
                    title="Sample content"
                    description="Review structure, controls and typography."
                />
                <StatCard title="Sample total" value="128" />
                <EmptyState
                    title="Nothing here yet"
                    description="Sample empty state."
                />
            </PageSection>
        </TemplateSlot>
    );
}
export default function TemplatesGallery() {
    const { manifest } = useTemplate();
    return (
        <>
            <Head title="Template gallery" />
            <div className="space-y-8 p-6">
                <h1 className="text-2xl font-semibold">Template gallery</h1>
                {SLOT_NAMES.map((name) => (
                    <section key={name} className="space-y-3">
                        <h2 className="text-lg font-semibold">{name}</h2>
                        <div className="grid items-start gap-4 xl:grid-cols-3">
                            {manifest.map((item) => (
                                <div
                                    key={item.slug}
                                    data-template={item.slug}
                                    style={
                                        item.slug === 'default'
                                            ? baseTokens
                                            : undefined
                                    }
                                    className="template-gallery-preview relative isolate overflow-auto rounded-xl border border-border bg-background text-foreground"
                                >
                                    <h3 className="border-b border-border p-3 font-semibold">
                                        {item.label}
                                    </h3>
                                    <TemplateScope
                                        template={getLoadedTemplate(item.slug)}
                                    >
                                        <SidebarProvider>
                                            <Sample name={name} />
                                        </SidebarProvider>
                                    </TemplateScope>
                                </div>
                            ))}
                        </div>
                    </section>
                ))}
            </div>
        </>
    );
}
TemplatesGallery.layout = slot('public');
