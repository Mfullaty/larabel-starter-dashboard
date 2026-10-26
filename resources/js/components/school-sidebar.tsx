import { Link } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';
import { SchoolNavigation } from '@/components/school-navigation';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarHeader,
    SidebarContent,
    SidebarFooter,
    SidebarMenu,
    SidebarMenuItem,
    SidebarMenuButton,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';

export function SchoolSidebar() {
    return (
        <Sidebar collapsible="icon" className="school-sidebar">
            <SidebarHeader className="school-sidebar-brand">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild tooltip="Edutrio">
                            <Link href={dashboard()}>
                                <AppLogoIcon className="size-8 shrink-0" />
                                <span className="school-brand-name group-data-[collapsible=icon]:hidden">
                                    edutrio
                                    <span className="mt-0.5 block text-[10px] font-normal tracking-normal text-muted-foreground">
                                        School workspace
                                    </span>
                                </span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>
            <SidebarContent className="school-sidebar-scroll">
                <SchoolNavigation />
            </SidebarContent>
            <SidebarFooter className="school-sidebar-footer">
                <div className="rounded-xl border border-sidebar-border px-3 py-2 group-data-[collapsible=icon]:hidden">
                    <p className="text-xs font-medium">
                        Academic year 2026 / 27
                    </p>
                    <p className="mt-1 text-[10px] text-muted-foreground">
                        Term 1 · School management
                    </p>
                </div>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
