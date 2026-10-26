import { TemplateSlot } from '@/templates/slot';
import { useTemplate } from '@/templates/provider';
import type { SlotProps } from '@/templates/contract';
export default function SettingsLayout({ children }: SlotProps) {
    const {
        kit: { PageHeader },
    } = useTemplate();
    return (
        <div className="space-y-6 p-4">
            <div className="border-b border-border pb-4">
                <PageHeader
                    title="Settings"
                    description="Manage your profile and account settings"
                />
            </div>
            <div className="grid gap-8 lg:grid-cols-[12rem_minmax(0,1fr)]">
                <TemplateSlot name="settingsNav" />
                <section className="min-w-0 space-y-10">{children}</section>
            </div>
        </div>
    );
}
