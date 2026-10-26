import {
    DashboardHeading,
    FinancePanel,
    AdmissionsRing,
    CollectionsPanel,
} from '@/templates/shared/dashboard';
export default function Dashboard() {
    return (
        <div className="school-dashboard atelier-dashboard">
            <DashboardHeading
                title="Welcome back to your school."
                description="Less noise. More room for what matters."
            />
            <FinancePanel />
            <div className="atelier-dashboard-grid">
                <AdmissionsRing />
                <CollectionsPanel />
            </div>
        </div>
    );
}
