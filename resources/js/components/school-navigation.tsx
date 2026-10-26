import { Link } from '@inertiajs/react';
import { ChevronRight, LayoutDashboard, Search, Settings2 } from 'lucide-react';
import { useState } from 'react';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Input } from '@/components/ui/input';
import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuItem,
    SidebarMenuButton,
    useSidebar,
} from '@/components/ui/sidebar';
import {
    SCHOOL_NAVIGATION,
    filterSchoolNavigation,
    type SchoolMenuItem,
} from '@/lib/school-navigation';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { dashboard } from '@/routes';
import { edit } from '@/routes/appearance';

function MenuNode({
    item,
    filtering,
}: {
    item: SchoolMenuItem;
    filtering: boolean;
}) {
    const { state, setOpen } = useSidebar();
    const [open, setExpanded] = useState(false);
    const Icon = item.icon;
    const label = (
        <>
            {Icon && <Icon />}
            <span className="min-w-0 flex-1 truncate group-data-[collapsible=icon]:hidden">
                {item.title}
            </span>
        </>
    );
    if (!item.children)
        return (
            <SidebarMenuItem>
                <SidebarMenuButton
                    disabled
                    title={`${item.title} — module not connected yet`}
                    tooltip={item.title}
                    className="school-menu-pending"
                >
                    {label}
                </SidebarMenuButton>
            </SidebarMenuItem>
        );
    return (
        <Collapsible
            asChild
            open={filtering || open}
            onOpenChange={setExpanded}
        >
            <SidebarMenuItem>
                <CollapsibleTrigger asChild>
                    <SidebarMenuButton
                        tooltip={item.title}
                        onClick={() => {
                            if (state === 'collapsed') setOpen(true);
                        }}
                        className="group/disclosure"
                    >
                        {label}
                        <ChevronRight className="ml-auto size-3.5 transition-transform group-data-[collapsible=icon]:hidden group-data-open/disclosure:rotate-90" />
                    </SidebarMenuButton>
                </CollapsibleTrigger>
                <CollapsibleContent className="group-data-[collapsible=icon]:hidden">
                    <SidebarMenu
                        className="my-1 ml-4 w-auto border-l border-sidebar-border pl-2"
                        aria-label={item.title}
                    >
                        {item.children.map((child) => (
                            <MenuNode
                                key={child.title}
                                item={child}
                                filtering={filtering}
                            />
                        ))}
                    </SidebarMenu>
                </CollapsibleContent>
            </SidebarMenuItem>
        </Collapsible>
    );
}

export function SchoolNavigation() {
    const [query, setQuery] = useState('');
    const { isCurrentUrl } = useCurrentUrl();
    const { setOpenMobile } = useSidebar();
    const nodes = filterSchoolNavigation(SCHOOL_NAVIGATION, query);
    return (
        <nav aria-label="School navigation" className="min-h-0">
            <div className="relative mx-3 mb-4 group-data-[collapsible=icon]:hidden">
                <Search className="pointer-events-none absolute top-2.5 left-3 size-3.5 text-muted-foreground" />
                <Input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    aria-label="Filter school modules"
                    placeholder="Find a module…"
                    className="h-9 bg-sidebar-accent/40 pl-9 text-xs"
                />
            </div>
            <SidebarGroup className="px-3 py-0">
                <SidebarGroupLabel>Workspace</SidebarGroupLabel>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            asChild
                            isActive={isCurrentUrl(dashboard())}
                            tooltip="Dashboard"
                        >
                            <Link
                                href={dashboard()}
                                onClick={() => setOpenMobile(false)}
                            >
                                <LayoutDashboard />
                                <span>Overview</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarGroup>
            <SidebarGroup className="px-3">
                <SidebarGroupLabel>School management</SidebarGroupLabel>
                <SidebarMenu>
                    {nodes.map((item) => (
                        <MenuNode
                            key={item.title}
                            item={item}
                            filtering={Boolean(query.trim())}
                        />
                    ))}
                </SidebarMenu>
                {nodes.length === 0 && (
                    <p
                        role="status"
                        className="px-3 py-4 text-xs text-muted-foreground"
                    >
                        No modules found.
                    </p>
                )}
            </SidebarGroup>
            <SidebarGroup className="px-3 py-0">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            asChild
                            isActive={isCurrentUrl(edit())}
                            tooltip="Appearance"
                        >
                            <Link
                                href={edit()}
                                onClick={() => setOpenMobile(false)}
                            >
                                <Settings2 />
                                <span>Appearance</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarGroup>
        </nav>
    );
}
