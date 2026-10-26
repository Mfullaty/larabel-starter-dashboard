import { Separator } from '@/components/ui/separator';
import { useTemplate } from '@/templates/provider';
import { TemplateSlot } from '@/templates/slot';
import type { SlotProps } from '@/templates/contract';

export default function SettingsLayout({ children }: SlotProps) {
    const {
        kit: { PageHeader },
    } = useTemplate();
    return (
        <div className="px-4 py-6">
            <PageHeader
                title="Settings"
                description="Manage your profile and account settings"
            />
            <div className="flex flex-col lg:flex-row lg:space-x-12">
                <TemplateSlot name="settingsNav" />
                <Separator className="my-6 lg:hidden" />
                <div className="min-w-0 flex-1">
                    <section className="w-full space-y-12">{children}</section>
                </div>
            </div>
        </div>
    );
}
