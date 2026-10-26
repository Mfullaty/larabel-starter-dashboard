import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { settingsNavigation } from '@/lib/settings-navigation';
import { cn } from '@/lib/utils';

export default function SettingsNav() {
    const { isCurrentOrParentUrl } = useCurrentUrl();
    return (
        <nav
            data-slot="settings-nav"
            aria-label="Settings"
            className="flex gap-2 overflow-x-auto border-b border-border pb-3"
        >
            {settingsNavigation.map((item) => (
                <Button
                    key={item.title}
                    variant="ghost"
                    asChild
                    className={cn(
                        isCurrentOrParentUrl(item.href) &&
                            'bg-accent text-accent-foreground',
                    )}
                >
                    <Link href={item.href}>{item.title}</Link>
                </Button>
            ))}
        </nav>
    );
}
