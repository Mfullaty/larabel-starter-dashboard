import type { Page, SharedPageProps } from '@inertiajs/core';
import type { ComponentType } from 'react';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { TemplateProvider } from './provider';
import { getLoadedTemplate, loadTemplate } from './registry';

const pages = import.meta.glob<{ default: ComponentType }>('../pages/**/*.tsx');
export async function resolvePage(name: string, page?: Page<SharedPageProps>) {
    const loader = pages[`../pages/${name}.tsx`];
    if (!loader) throw new Error(`Unknown page: ${name}`);
    await loadTemplate((page?.props.template as string) || 'default');
    if (name === 'dev/templates')
        await Promise.all(
            (page?.props.templates || []).map((item) =>
                loadTemplate(item.slug),
            ),
        );
    return (await loader()).default;
}
export function withTemplate(
    app: React.ReactElement,
    { page }: { page: Page<SharedPageProps> },
) {
    return (
        <TemplateProvider
            initialTemplate={getLoadedTemplate(
                (page.props.template as string) || 'default',
            )}
            initialSlug={(page.props.template as string) || 'default'}
            manifest={page.props.templates}
            canManage={page.props.canManageTemplates}
        >
            <TooltipProvider delayDuration={0}>
                {app}
                <Toaster />
            </TooltipProvider>
        </TemplateProvider>
    );
}
