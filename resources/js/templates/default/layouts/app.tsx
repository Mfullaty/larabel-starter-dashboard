import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { TemplateSlot } from '@/templates/slot';
import type { SlotProps } from '@/templates/contract';
export default function AppLayout({ children, breadcrumbs = [] }: SlotProps) {
    return (
        <AppShell
            variant="sidebar"
            className="school-workspace"
            defaultSidebarOpen={false}
        >
            <TemplateSlot name="sidebar" />
            <AppContent
                variant="sidebar"
                data-slot="app-content"
                className="school-workspace-main"
            >
                <TemplateSlot name="header" breadcrumbs={breadcrumbs} />
                {children}
            </AppContent>
        </AppShell>
    );
}
