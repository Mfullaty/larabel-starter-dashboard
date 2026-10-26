import { Link, usePage } from '@inertiajs/react';
import { Bell, Search } from 'lucide-react';
import { useState } from 'react';
import { AppFullScreenButton } from '@/components/app-full-screen-button';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { ModeToggle } from '@/components/mode-toggle';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SidebarTrigger } from '@/components/ui/sidebar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { UserMenuContent } from '@/components/user-menu-content';
import { dashboard } from '@/routes';
import { edit } from '@/routes/appearance';
import { edit as profile } from '@/routes/profile';
import type { SlotProps } from '@/templates/contract';

const destinations = [
    { title: 'Dashboard', href: dashboard() },
    { title: 'Appearance settings', href: edit() },
    { title: 'My profile', href: profile() },
];
export function SchoolWorkspaceHeader({ breadcrumbs = [] }: SlotProps) {
    const { auth } = usePage().props;
    const [search, setSearch] = useState('');
    const [searchOpen, setSearchOpen] = useState(false);
    const matches = destinations.filter((item) =>
        item.title.toLowerCase().includes(search.toLowerCase()),
    );
    const initials = (auth.user?.name || 'School office')
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('');
    return (
        <header data-slot="app-header" className="school-workspace-header">
            <div className="school-header-context">
                <SidebarTrigger />
                <div className="school-header-location">
                    <span className="school-header-eyebrow">
                        School workspace
                    </span>
                    <Breadcrumbs breadcrumbs={breadcrumbs} />
                </div>
            </div>
            <div className="school-header-actions">
                <Popover open={searchOpen} onOpenChange={setSearchOpen}>
                    <PopoverTrigger asChild>
                        <Button
                            variant="ghost"
                            className="school-search-trigger"
                        >
                            <Search className="size-4" />
                            <span>Search workspace…</span>
                            <kbd className="ml-auto rounded-sm border border-border px-1 text-[10px]">
                                /
                            </kbd>
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent align="end" className="w-72">
                        <Input
                            autoFocus
                            placeholder="Find a page…"
                            aria-label="Search available pages"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                        <div className="space-y-1">
                            {matches.map((item) => (
                                <Button
                                    key={item.title}
                                    asChild
                                    variant="ghost"
                                    className="w-full justify-start"
                                >
                                    <Link
                                        href={item.href}
                                        onClick={() => setSearchOpen(false)}
                                    >
                                        {item.title}
                                    </Link>
                                </Button>
                            ))}
                            {matches.length === 0 && (
                                <p className="text-xs text-muted-foreground">
                                    No available pages found. Use the sidebar to
                                    browse upcoming school modules.
                                </p>
                            )}
                        </div>
                    </PopoverContent>
                </Popover>
                <Popover>
                    <PopoverTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            aria-label="View preview notifications"
                            className="school-notification-button"
                        >
                            <Bell className="size-4" />
                            <span className="school-notification-dot" />
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent align="end">
                        <h2 className="font-semibold">Notice board</h2>
                        <p className="text-xs text-muted-foreground">
                            Preview notices · not live school notifications
                        </p>
                        <p className="text-sm">
                            Parent consultations are scheduled for Friday.
                        </p>
                        <p className="text-sm">
                            Term assessments begin next week.
                        </p>
                    </PopoverContent>
                </Popover>
                <AppFullScreenButton singleButton />
                <ModeToggle />
                {auth.user && (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                aria-label="Open account menu"
                                className="school-user-avatar"
                            >
                                {initials}
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <UserMenuContent user={auth.user} />
                        </DropdownMenuContent>
                    </DropdownMenu>
                )}
            </div>
        </header>
    );
}
