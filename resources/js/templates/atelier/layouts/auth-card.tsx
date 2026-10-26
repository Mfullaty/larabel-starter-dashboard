import { Link } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { home } from '@/routes';
import type { SlotProps } from '@/templates/contract';
export default function AuthCard({ children, title, description }: SlotProps) {
    return (
        <div
            data-slot="auth-card"
            className="flex w-full max-w-md flex-col gap-6"
        >
            <Link
                href={home()}
                className="flex items-center gap-2 self-center font-medium"
            >
                <div className="flex h-9 w-9 items-center justify-center">
                    <AppLogoIcon className="size-9 fill-current text-foreground" />
                </div>
            </Link>

            <div className="flex flex-col gap-6">
                <Card className="rounded-xl">
                    <CardHeader className="px-10 pt-8 pb-0 text-center">
                        <CardTitle className="text-xl">
                            <h1>{title}</h1>
                        </CardTitle>
                        <CardDescription>{description}</CardDescription>
                    </CardHeader>
                    <CardContent className="px-10 py-8">{children}</CardContent>
                </Card>
            </div>
        </div>
    );
}
