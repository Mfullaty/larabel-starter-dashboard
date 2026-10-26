import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import PageHeader from './page-header';
import type { Kit } from '@/templates/contract';

export const kit: Kit = {
    PageHeader,
    PageSection: ({ title, children }) => (
        <section className="space-y-6">
            {title && <PageHeader title={title} variant="small" />}
            {children}
        </section>
    ),
    EmptyState: ({ title, description }) => (
        <div className="rounded-lg border border-dashed border-border p-8 text-center">
            <PageHeader
                title={title}
                description={description}
                variant="small"
            />
        </div>
    ),
    StatCard: ({ title, value, description }) => (
        <Card>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
                {description && (
                    <CardDescription>{description}</CardDescription>
                )}
            </CardHeader>
            <CardContent className="text-2xl font-semibold">
                {value}
            </CardContent>
        </Card>
    ),
};
