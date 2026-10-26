import { Link, usePage } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';
import { home } from '@/routes';
import { TemplateSlot } from '@/templates/slot';
import type { SlotProps } from '@/templates/contract';

export default function AuthLayout(props: SlotProps) {
    const { name } = usePage().props;
    return (
        <div className="grid min-h-svh lg:grid-cols-2">
            <aside className="hidden flex-col justify-between bg-primary p-12 text-primary-foreground lg:flex">
                <Link
                    href={home()}
                    className="flex items-center gap-3 text-xl font-semibold"
                >
                    <AppLogoIcon className="size-10" />
                    {name}
                </Link>
                <div className="space-y-4">
                    <p className="text-4xl font-semibold">
                        A clear view of your day.
                    </p>
                    <p className="text-lg">
                        Everything you need, in one place.
                    </p>
                </div>
            </aside>
            <main className="flex items-center justify-center bg-background p-6 md:p-12">
                <TemplateSlot {...props} name="authCard" />
            </main>
        </div>
    );
}
