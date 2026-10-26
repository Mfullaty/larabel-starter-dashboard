import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn, toUrl } from '@/lib/utils';
import { settingsNavigation } from '@/lib/settings-navigation';

export default function SettingsNav() {
    const { isCurrentOrParentUrl } = useCurrentUrl();
    return (
        <aside className="w-full shrink-0 lg:w-48">
            <nav
                data-slot="settings-nav"
                className="flex flex-col space-y-1 space-x-0"
                aria-label="Settings"
            >
                {settingsNavigation.map((item, index) => (
                    <Button
                        key={`${toUrl(item.href)}-${index}`}
                        size="sm"
                        variant="ghost"
                        asChild
                        className={cn('w-full justify-start', {
                            'bg-muted': isCurrentOrParentUrl(item.href),
                        })}
                    >
                        <Link href={item.href}>
                            {item.icon && <item.icon className="h-4 w-4" />}
                            {item.title}
                        </Link>
                    </Button>
                ))}
            </nav>
        </aside>
    );
}
