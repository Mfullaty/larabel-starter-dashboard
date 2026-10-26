import type { Kit } from '@/templates/contract';
export const kit: Partial<Kit> = {
    PageHeader: ({ title, description, variant }) => (
        <header
            data-slot="page-header"
            className={
                variant === 'small'
                    ? 'space-y-1'
                    : 'mb-8 space-y-2 border-l-4 border-primary pl-4'
            }
        >
            <h2
                className={
                    variant === 'small'
                        ? 'text-base font-semibold'
                        : 'text-2xl font-semibold'
                }
            >
                {title}
            </h2>
            {description && (
                <p className="text-sm text-muted-foreground">{description}</p>
            )}
        </header>
    ),
    StatCard: ({ title, value, description }) => (
        <article
            data-slot="stat-card"
            className="flex items-center justify-between gap-6 rounded-xl border border-border bg-card p-6 text-card-foreground"
        >
            <div>
                <h3 className="font-semibold">{title}</h3>
                {description && (
                    <p className="text-sm text-muted-foreground">
                        {description}
                    </p>
                )}
            </div>
            <p className="text-3xl font-semibold text-primary">{value}</p>
        </article>
    ),
};
