import { ClipboardList, GraduationCap, Users } from 'lucide-react';
import { SCHOOL_PREVIEW } from '@/lib/school-dashboard';
import {
    DashboardHeading,
    StatTile,
    AcademicBanner,
    ClassesPanel,
    AgendaPanel,
    SchoolPulse,
    AttendanceRing,
    EventsPanel,
} from '@/templates/shared/dashboard';
export default function Dashboard() {
    return (
        <div className="school-dashboard horizon-dashboard">
            <DashboardHeading
                title="My school, at a glance"
                description="A clearer picture of learning, people and progress."
            />
            <div className="horizon-dashboard-grid">
                <div className="dashboard-main-column">
                    <div className="dashboard-stat-grid">
                        <StatTile
                            title="Student community"
                            value={SCHOOL_PREVIEW.students}
                            detail="Learning together, every day"
                            icon={Users}
                            accent
                        />
                        <StatTile
                            title="Attendance this term"
                            value={SCHOOL_PREVIEW.attendance}
                            detail="2.1% above last term"
                            icon={ClipboardList}
                        />
                        <StatTile
                            title="Active classes"
                            value={SCHOOL_PREVIEW.classes}
                            detail="Across all year groups"
                            icon={GraduationCap}
                        />
                    </div>
                    <AcademicBanner />
                    <ClassesPanel />
                    <AgendaPanel />
                </div>
                <aside
                    aria-label="School profile and attendance"
                    className="dashboard-right-column"
                >
                    <SchoolPulse />
                    <AttendanceRing />
                    <EventsPanel />
                </aside>
            </div>
        </div>
    );
}
