import { useTemplate } from '@/templates/provider';
import { TemplateSlot } from '@/templates/slot';
import type { SlotProps } from '@/templates/contract';

export default function SettingsLayout({ children }: SlotProps) {
    const {
        kit: { PageHeader },
    } = useTemplate();
    return (
        <div className="space-y-8 px-4 py-8">
            <PageHeader
                title="Settings"
                description="Manage your profile and account settings"
            />
            <TemplateSlot name="settingsNav" />
            <section className="min-w-0 space-y-12">{children}</section>
        </div>
    );
}
