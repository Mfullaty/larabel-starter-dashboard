import { TemplateSlot, slot } from '@/templates/slot';
import { Head } from '@inertiajs/react';
import { dashboard } from '@/routes';

export default function Dashboard() {
    return (
        <>
            <Head title="Dashboard" />
            <TemplateSlot name="dashboard" />
        </>
    );
}

Dashboard.layout = slot('app', {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
});
