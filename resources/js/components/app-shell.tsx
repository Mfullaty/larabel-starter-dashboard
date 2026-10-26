import { usePage } from '@inertiajs/react';
import type { CSSProperties, ReactNode } from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import type { AppVariant } from '@/types';

type Props = {
    children: ReactNode;
    variant?: AppVariant;
    className?: string;
    defaultSidebarOpen?: boolean;
};

export function AppShell({
    children,
    variant = 'sidebar',
    className,
    defaultSidebarOpen,
}: Props) {
    const isOpen = usePage().props.sidebarOpen;

    if (variant === 'header') {
        return (
            <div className="flex min-h-screen w-full flex-col">{children}</div>
        );
    }

    return (
        <SidebarProvider
            defaultOpen={defaultSidebarOpen ?? isOpen}
            className={className}
            style={
                {
                    '--sidebar-width': 'var(--template-sidebar-width, 16rem)',
                    '--sidebar-width-icon':
                        'var(--template-sidebar-width-icon, 3rem)',
                } as CSSProperties
            }
        >
            {children}
        </SidebarProvider>
    );
}
