import { GraduationCap, Receipt, Users } from 'lucide-react';
import { SCHOOL_PREVIEW } from '@/lib/school-dashboard';
import {
    DashboardHeading,
    StatTile,
    AttendancePanel,
    AdmissionList,
    NoticesPanel,
    EventsPanel,
    SchoolPulse,
} from '@/templates/shared/dashboard';
export default function Dashboard() {
    return (
        <div className="school-dashboard olive-dashboard">
            <DashboardHeading
                title="A good day to make a difference."
                description="Your school, connected. Here is the bigger picture."
            />
            <div className="olive-dashboard-grid">
                <div className="dashboard-main-column">
                    <div className="dashboard-stat-grid">
                        <StatTile
                            title="Student community"
                            value={SCHOOL_PREVIEW.students}
                            detail="Across 42 classes this term"
                            icon={GraduationCap}
                        />
                        <StatTile
                            title="New admissions"
                            value="40"
                            detail="24 students ready to begin"
                            icon={Users}
                        />
                        <StatTile
                            title="Monthly collections"
                            value="£42,580"
                            detail="A clear view of school finances"
                            icon={Receipt}
                        />
                    </div>
                    <AttendancePanel />
                    <AdmissionList />
                </div>
                <aside
                    aria-label="School activity"
                    className="dashboard-right-column"
                >
                    <SchoolPulse />
                    <NoticesPanel />
                    <EventsPanel />
                </aside>
            </div>
        </div>
    );
}
