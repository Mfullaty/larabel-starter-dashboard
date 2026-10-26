import type { Kit } from '@/templates/contract';
export const kit: Partial<Kit> = {
    PageHeader: ({ title, description, variant }) => (
        <header data-slot="page-header" className="space-y-2">
            <h2
                className={
                    variant === 'small'
                        ? 'text-lg font-medium'
                        : 'text-3xl font-medium'
                }
            >
                {title}
            </h2>
            {description && (
                <p className="max-w-xl text-sm text-muted-foreground">
                    {description}
                </p>
            )}
        </header>
    ),
    PageSection: ({ title, children }) => (
        <section
            data-slot="page-section"
            className="space-y-5 border-t border-border pt-5"
        >
            {title && <h3 className="text-lg font-medium">{title}</h3>}
            {children}
        </section>
    ),
};
