import { usePage } from '@inertiajs/react';
import { useId, useState, type ReactNode } from 'react';
import {
    ArrowUpRight,
    BookOpen,
    CalendarDays,
    ChevronRight,
    Clock3,
    FlaskConical,
    GraduationCap,
    TrendingUp,
    Users,
    type LucideIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import {
    SCHOOL_PREVIEW,
    ADMISSION_BREAKDOWN,
    ATTENDANCE_SERIES,
    FINANCE_SERIES,
    type DashboardPeriod,
} from '@/lib/school-dashboard';

export function Panel({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    return <Card className={cn('dashboard-panel', className)}>{children}</Card>;
}
export function Initials({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <span className={cn('dashboard-initials', className)}>{children}</span>
    );
}
export function Status({ children }: { children: ReactNode }) {
    return <span className="dashboard-status">{children}</span>;
}
export function DashboardHeading({
    title = 'School overview',
    description = 'A little clarity for your school day.',
}: {
    title?: string;
    description?: string;
}) {
    const { auth } = usePage().props;
    return (
        <div className="dashboard-heading">
            <div>
                <p className="dashboard-eyebrow">
                    Welcome back,{' '}
                    {auth.user?.name?.split(' ')[0] || 'school office'}
                </p>
                <h1>{title}</h1>
                <p className="dashboard-description">{description}</p>
            </div>
            <div className="dashboard-heading-meta">
                <span className="dashboard-preview-badge">Preview data</span>
                <span className="dashboard-date">
                    <CalendarDays className="size-3.5" />
                    26 October 2026
                </span>
            </div>
        </div>
    );
}
export function StatTile({
    title,
    value,
    detail,
    icon: Icon,
    accent = false,
}: {
    title: string;
    value: string;
    detail: string;
    icon: LucideIcon;
    accent?: boolean;
}) {
    return (
        <Panel
            className={cn('dashboard-stat', accent && 'dashboard-stat-accent')}
        >
            <div className="dashboard-stat-top">
                <span>{title}</span>
                <Icon className="size-5" />
            </div>
            <strong>{value}</strong>
            <p>{detail}</p>
        </Panel>
    );
}
function PeriodSwitch({
    value,
    onChange,
}: {
    value: DashboardPeriod;
    onChange: (value: DashboardPeriod) => void;
}) {
    const options: DashboardPeriod[] = ['Week', 'Month', 'Term'];
    return (
        <div className="dashboard-periods" aria-label="Chart period">
            {options.map((period) => (
                <Button
                    key={period}
                    variant="ghost"
                    size="sm"
                    aria-pressed={value === period}
                    className="dashboard-period"
                    onClick={() => onChange(period)}
                >
                    {period}
                </Button>
            ))}
        </div>
    );
}
function Trend({
    values,
    secondary,
    label,
    attendance = false,
}: {
    values: number[];
    secondary?: number[];
    label: string;
    attendance?: boolean;
}) {
    const id = useId();
    const points = (series: number[]) =>
        series
            .map(
                (value, index) =>
                    `${(index * 560) / (series.length - 1)},${attendance ? (100 - value) * 6 + 8 : 150 - value * 1.35}`,
            )
            .join(' ');
    const primaryPoints = points(values);
    return (
        <svg
            className="dashboard-trend"
            viewBox="0 0 560 170"
            preserveAspectRatio="none"
            role="img"
            aria-label={label}
        >
            <defs>
                <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
                    <stop
                        offset="0%"
                        stopColor="var(--chart-1)"
                        stopOpacity="0.22"
                    />
                    <stop
                        offset="100%"
                        stopColor="var(--chart-1)"
                        stopOpacity="0"
                    />
                </linearGradient>
            </defs>
            {[20, 65, 110, 155].map((y) => (
                <line
                    key={y}
                    x1="0"
                    x2="560"
                    y1={y}
                    y2={y}
                    stroke="var(--border)"
                    strokeDasharray="4 7"
                    strokeOpacity="0.6"
                />
            ))}
            <polygon
                points={`0,170 ${primaryPoints} 560,170`}
                fill={`url(#${id})`}
            />
            <polyline
                points={primaryPoints}
                fill="none"
                stroke="var(--chart-1)"
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
            />
            {secondary && (
                <polyline
                    points={points(secondary)}
                    fill="none"
                    stroke="var(--chart-3)"
                    strokeWidth="2"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                />
            )}
        </svg>
    );
}
export function AttendancePanel() {
    const [period, setPeriod] = useState<DashboardPeriod>('Month');
    const data = ATTENDANCE_SERIES[period];
    return (
        <Panel className="dashboard-attendance">
            <div className="dashboard-panel-heading">
                <h2>Attendance overview</h2>
                <PeriodSwitch value={period} onChange={setPeriod} />
            </div>
            <div className="dashboard-chart-summary">
                <strong>{SCHOOL_PREVIEW.attendance}</strong>
                <span className="dashboard-positive">
                    <TrendingUp className="size-3.5" />
                    +2.1% this term
                </span>
            </div>
            <div className="dashboard-chart-with-axis">
                <div className="dashboard-y-axis">
                    <span>100%</span>
                    <span>95%</span>
                    <span>90%</span>
                    <span>85%</span>
                </div>
                <div className="min-w-0 flex-1">
                    <Trend
                        values={data.students}
                        secondary={data.staff}
                        attendance
                        label={`Preview ${period.toLowerCase()} student and staff attendance`}
                    />
                    <div className="dashboard-x-axis">
                        {data.labels.map((label) => (
                            <span key={label}>{label}</span>
                        ))}
                    </div>
                </div>
            </div>
            <div className="dashboard-chart-legend">
                <span>
                    <i className="bg-chart-1" />
                    Students
                </span>
                <span>
                    <i className="bg-chart-3" />
                    Staff
                </span>
                <span className="ml-auto">Sample attendance</span>
            </div>
        </Panel>
    );
}
export function AdmissionList() {
    const [expanded, setExpanded] = useState(false);
    return (
        <Panel className="dashboard-admissions">
            <div className="dashboard-panel-heading">
                <div>
                    <h2>Recent admissions</h2>
                    <p className="dashboard-caption">
                        A bright beginning, for every student.
                    </p>
                </div>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setExpanded(!expanded)}
                    aria-expanded={expanded}
                >
                    {expanded ? 'Show less' : 'View all'}
                    <ChevronRight className="size-3.5" />
                </Button>
            </div>
            <div className="dashboard-record-list">
                {SCHOOL_PREVIEW.admissions
                    .slice(0, expanded ? undefined : 3)
                    .map((student) => (
                        <div key={student.name} className="dashboard-record">
                            <Initials>{student.initials}</Initials>
                            <div className="min-w-0 flex-1">
                                <p className="truncate font-medium">
                                    {student.name}
                                </p>
                                <p className="dashboard-caption">
                                    {student.year} · Application received{' '}
                                    {student.date}
                                </p>
                            </div>
                            <Status>{student.status}</Status>
                        </div>
                    ))}
            </div>
        </Panel>
    );
}
export function NoticesPanel() {
    return (
        <Panel className="dashboard-notices">
            <div className="dashboard-panel-heading">
                <h2>School updates</h2>
                <span className="dashboard-count">4</span>
            </div>
            <div className="dashboard-notice-list">
                {SCHOOL_PREVIEW.notices.map((notice) => (
                    <article key={notice.name} className="dashboard-notice">
                        <Initials>{notice.initials}</Initials>
                        <div className="min-w-0">
                            <div className="flex items-center justify-between gap-2">
                                <h3>{notice.name}</h3>
                                <span>{notice.time}</span>
                            </div>
                            <p>{notice.text}</p>
                        </div>
                    </article>
                ))}
            </div>
        </Panel>
    );
}
export function EventsPanel() {
    return (
        <Panel className="dashboard-events">
            <div className="dashboard-panel-heading">
                <h2>Coming up</h2>
                <CalendarDays className="size-4 text-muted-foreground" />
            </div>
            {[
                {
                    day: '30',
                    month: 'OCT',
                    title: 'Parent consultations',
                    detail: 'Friday · 3:30 pm — 6:00 pm',
                },
                {
                    day: '02',
                    month: 'NOV',
                    title: 'Term assessments',
                    detail: 'Monday · All year groups',
                },
            ].map((event) => (
                <div key={event.title} className="dashboard-event">
                    <div className="dashboard-event-date">
                        <strong>{event.day}</strong>
                        <span>{event.month}</span>
                    </div>
                    <div>
                        <h3>{event.title}</h3>
                        <p>{event.detail}</p>
                    </div>
                </div>
            ))}
        </Panel>
    );
}
export function SchoolPulse() {
    return (
        <Panel className="dashboard-school-profile">
            <div className="dashboard-school-crest">
                <GraduationCap className="size-9" />
            </div>
            <h2>{SCHOOL_PREVIEW.school}</h2>
            <p className="dashboard-caption">
                Learning today. Leading tomorrow.
            </p>
            <Status>Academic year 2026 / 27</Status>
            <div className="dashboard-profile-stats">
                <div>
                    <strong>{SCHOOL_PREVIEW.students}</strong>
                    <span>Students</span>
                </div>
                <div>
                    <strong>{SCHOOL_PREVIEW.staff}</strong>
                    <span>Staff</span>
                </div>
                <div>
                    <strong>{SCHOOL_PREVIEW.classes}</strong>
                    <span>Classes</span>
                </div>
            </div>
        </Panel>
    );
}
export function AttendanceRing() {
    return (
        <Panel className="dashboard-attendance-ring">
            <div className="dashboard-panel-heading">
                <h2>School pulse</h2>
                <span className="dashboard-caption">This term</span>
            </div>
            <div className="dashboard-ring">
                <svg
                    viewBox="0 0 120 120"
                    role="img"
                    aria-label="Preview attendance 94.2 percent"
                >
                    <circle
                        cx="60"
                        cy="60"
                        r="46"
                        fill="none"
                        stroke="var(--muted)"
                        strokeWidth="12"
                    />
                    <circle
                        cx="60"
                        cy="60"
                        r="46"
                        fill="none"
                        stroke="var(--chart-1)"
                        strokeWidth="12"
                        strokeDasharray="272.3 289.1"
                        strokeLinecap="round"
                        transform="rotate(-90 60 60)"
                    />
                </svg>
                <div>
                    <strong>
                        94.2<span>%</span>
                    </strong>
                    <span>Attendance</span>
                </div>
            </div>
            <div className="dashboard-progress-list">
                {[
                    { label: 'Students attending', value: 94.2 },
                    { label: 'Staff attending', value: 97 },
                    { label: 'Lessons completed', value: 86 },
                ].map((item) => (
                    <div key={item.label}>
                        <p>
                            <span>{item.label}</span>
                            <strong>{item.value}%</strong>
                        </p>
                        <Progress value={item.value} aria-label={item.label} />
                    </div>
                ))}
            </div>
        </Panel>
    );
}
export function ClassesPanel() {
    return (
        <section className="space-y-3">
            <div className="dashboard-panel-heading">
                <h2>Learning in focus</h2>
                <span className="dashboard-caption">Sample classes</span>
            </div>
            <div className="dashboard-class-grid">
                {[
                    {
                        title: 'Mathematics',
                        year: 'Year 9 · Section A',
                        teacher: 'Marcus Lee',
                        students: 32,
                        progress: 76,
                        Icon: BookOpen,
                    },
                    {
                        title: 'Science & discovery',
                        year: 'Year 10 · Section B',
                        teacher: 'Sophie Patel',
                        students: 28,
                        progress: 64,
                        Icon: FlaskConical,
                    },
                ].map(({ Icon, ...item }) => (
                    <Panel key={item.title} className="dashboard-class-card">
                        <div className="dashboard-class-illustration">
                            <Icon className="size-10" />
                            <span className="dashboard-class-orbit" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <h3>{item.title}</h3>
                            <p className="dashboard-caption">{item.year}</p>
                            <div className="dashboard-class-meta">
                                <span>
                                    <Users className="size-3" />
                                    {item.students}
                                </span>
                                <span>
                                    <BookOpen className="size-3" />
                                    12 lessons
                                </span>
                            </div>
                            <div className="dashboard-class-progress">
                                <span>Syllabus progress</span>
                                <strong>{item.progress}%</strong>
                            </div>
                            <Progress
                                value={item.progress}
                                aria-label={`${item.title} syllabus progress`}
                            />
                            <p className="mt-2 text-[10px] text-muted-foreground">
                                {item.teacher}
                            </p>
                        </div>
                    </Panel>
                ))}
            </div>
        </section>
    );
}
export function AgendaPanel() {
    const [day, setDay] = useState(0);
    const days = [
        { day: 'Mon', date: '26' },
        { day: 'Tue', date: '27' },
        { day: 'Wed', date: '28' },
        { day: 'Thu', date: '29' },
        { day: 'Fri', date: '30' },
    ];
    const lessons =
        day === 4
            ? ['Morning assembly', 'Parent consultations']
            : ['English language', 'Mathematics', 'Science & discovery'];
    return (
        <Panel className="dashboard-agenda">
            <div className="dashboard-panel-heading">
                <h2>
                    School day{' '}
                    <span className="dashboard-caption">26 — 30 Oct</span>
                </h2>
                <span className="dashboard-caption">Preview timetable</span>
            </div>
            <div className="dashboard-week-strip">
                {days.map((item, index) => (
                    <button
                        type="button"
                        key={item.day}
                        aria-pressed={day === index}
                        onClick={() => setDay(index)}
                    >
                        <span>{item.day}</span>
                        <strong>{item.date}</strong>
                        <i />
                    </button>
                ))}
            </div>
            <div className="dashboard-agenda-items">
                {lessons.map((title, index) => (
                    <div key={title} className="dashboard-agenda-item">
                        <span className="dashboard-agenda-time">
                            {9 + index}:00
                        </span>
                        <div className="dashboard-agenda-line" />
                        <div className="flex-1">
                            <h3>{title}</h3>
                            <p>
                                Year {8 + index} · Room {12 + index} ·{' '}
                                {days[day].day}
                            </p>
                        </div>
                        <span className="dashboard-agenda-length">
                            <Clock3 className="size-3" />
                            50 min
                        </span>
                    </div>
                ))}
            </div>
        </Panel>
    );
}
export function FinancePanel() {
    const [period, setPeriod] = useState<DashboardPeriod>('Term');
    const data = FINANCE_SERIES[period];
    return (
        <Panel className="dashboard-finance">
            <div className="dashboard-panel-heading">
                <h2>Fees overview</h2>
                <PeriodSwitch value={period} onChange={setPeriod} />
            </div>
            <div className="dashboard-finance-body">
                <div className="dashboard-finance-total">
                    <span>Total fees collected · GBP</span>
                    <div>
                        <strong>{data.total}</strong>
                        <span className="dashboard-positive">
                            <TrendingUp className="size-3.5" />
                            {data.change}
                        </span>
                    </div>
                    <p>Preview collections for this {period.toLowerCase()}</p>
                </div>
                <div className="dashboard-finance-graph">
                    <Trend
                        values={data.values}
                        label={`Preview fee collections for this ${period.toLowerCase()}`}
                    />
                    <div className="dashboard-x-axis">
                        {data.labels.map((label, index) => (
                            <span key={index}>{label}</span>
                        ))}
                    </div>
                </div>
            </div>
            <div className="dashboard-finance-breakdown">
                {[
                    { label: 'Tuition fees', value: '£92,400' },
                    { label: 'Transport', value: '£18,250' },
                    { label: 'Activities', value: '£11,800' },
                    { label: 'Other fees', value: '£6,000' },
                ].map((item) => (
                    <div key={item.label}>
                        <span>{item.label}</span>
                        <strong>
                            {item.value}
                            <ArrowUpRight className="size-3.5" />
                        </strong>
                    </div>
                ))}
            </div>
            <p className="dashboard-caption">
                Breakdown shows the full term. All amounts are illustrative.
            </p>
        </Panel>
    );
}
export function AdmissionsRing() {
    const total = ADMISSION_BREAKDOWN.reduce(
        (sum, item) => sum + item.value,
        0,
    );
    return (
        <Panel className="dashboard-admission-ring">
            <div className="dashboard-panel-heading">
                <h2>Admissions</h2>
                <span className="dashboard-caption">This term</span>
            </div>
            <div className="dashboard-admission-ring-body">
                <div>
                    <span className="dashboard-caption">
                        Applications received
                    </span>
                    <strong className="dashboard-ring-total">
                        {total}
                        <ArrowUpRight className="size-4 text-primary" />
                    </strong>
                    <div className="dashboard-ring-legend">
                        {ADMISSION_BREAKDOWN.map((item) => (
                            <p key={item.label}>
                                <i
                                    style={{
                                        backgroundColor: `var(--${item.token})`,
                                    }}
                                />
                                <span>{item.label}</span>
                                <strong>{item.value}</strong>
                            </p>
                        ))}
                    </div>
                </div>
                <svg
                    viewBox="0 0 150 150"
                    role="img"
                    aria-label={`Preview admissions: ${total} applications; 24 accepted, 8 pending, 6 in review, 2 declined`}
                >
                    {ADMISSION_BREAKDOWN.map((item, index) => {
                        const radius = 63 - index * 13;
                        const circumference = 2 * Math.PI * radius;
                        return (
                            <g key={item.label}>
                                <circle
                                    cx="75"
                                    cy="75"
                                    r={radius}
                                    fill="none"
                                    stroke="var(--muted)"
                                    strokeWidth="9"
                                />
                                <circle
                                    cx="75"
                                    cy="75"
                                    r={radius}
                                    fill="none"
                                    stroke={`var(--${item.token})`}
                                    strokeWidth="9"
                                    strokeLinecap="round"
                                    strokeDasharray={`${(item.value / total) * circumference} ${circumference}`}
                                    transform="rotate(-90 75 75)"
                                />
                            </g>
                        );
                    })}
                </svg>
            </div>
        </Panel>
    );
}
export function CollectionsPanel() {
    const [expanded, setExpanded] = useState(false);
    return (
        <Panel className="dashboard-collections">
            <div className="dashboard-panel-heading">
                <h2>Recent collections</h2>
                <Button
                    variant="ghost"
                    size="sm"
                    aria-expanded={expanded}
                    onClick={() => setExpanded(!expanded)}
                >
                    {expanded ? 'Show less' : 'View all'}
                    <ChevronRight className="size-3.5" />
                </Button>
            </div>
            <div className="overflow-x-auto">
                <table className="dashboard-table">
                    <caption className="sr-only">
                        Sample fee collections
                    </caption>
                    <thead>
                        <tr>
                            <th>Student</th>
                            <th>Amount</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {SCHOOL_PREVIEW.collections
                            .slice(0, expanded ? undefined : 3)
                            .map((item) => (
                                <tr key={item.name}>
                                    <td>
                                        <strong>{item.name}</strong>
                                        <span>
                                            {item.year} · {item.method}
                                        </span>
                                    </td>
                                    <td className="whitespace-nowrap">
                                        {item.amount}
                                    </td>
                                    <td>
                                        <Status>{item.status}</Status>
                                    </td>
                                </tr>
                            ))}
                    </tbody>
                </table>
            </div>
        </Panel>
    );
}
export function AcademicBanner() {
    return (
        <div className="dashboard-academic-banner">
            <div className="dashboard-banner-icon">
                <GraduationCap className="size-7" />
            </div>
            <div>
                <h2>Make room for a little more possibility.</h2>
                <p>
                    A connected view of your students, lessons and school day.
                </p>
            </div>
            <span className="dashboard-status hidden sm:inline-flex">
                Term 1
            </span>
        </div>
    );
}
