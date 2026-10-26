import { slot } from '@/templates/slot';
import { TemplateSelector } from '@/templates/selector';
import { Head } from '@inertiajs/react';
import AppearanceTabs from '@/components/appearance-tabs';
import { useTemplate } from '@/templates/provider';
import { ThemeEditor } from '@/components/theme/theme-editor';
import { edit as editAppearance } from '@/routes/appearance';

export default function Appearance() {
    const {
        kit: { PageHeader },
    } = useTemplate();
    return (
        <>
            <Head title="Appearance settings" />
            <h1 className="sr-only">Appearance settings</h1>
            <div className="space-y-6">
                <PageHeader
                    variant="small"
                    title="Appearance settings"
                    description="Update the appearance settings for your account"
                />
                <AppearanceTabs />
            </div>
            <TemplateSelector />
            <ThemeEditor />
        </>
    );
}

Appearance.layout = slot('settings', {
    breadcrumbs: [
        {
            title: 'Appearance settings',
            href: editAppearance(),
        },
    ],
});
