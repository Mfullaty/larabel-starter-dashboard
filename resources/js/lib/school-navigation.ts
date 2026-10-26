import {
    Album,
    Award,
    Backpack,
    Banknote,
    BookOpen,
    BookOpenCheck,
    Bus,
    CalendarDays,
    ClipboardCheck,
    Contact,
    FileChartColumn,
    GraduationCap,
    HandCoins,
    House,
    IdCard,
    LibraryBig,
    MessagesSquare,
    Package,
    School,
    Settings2,
    Users,
    Wallet,
    type LucideIcon,
} from 'lucide-react';

export interface SchoolMenuItem {
    title: string;
    icon?: LucideIcon;
    children?: SchoolMenuItem[];
}
const items = (...titles: string[]): SchoolMenuItem[] =>
    titles.map((title) => ({ title }));

export const SCHOOL_NAVIGATION: SchoolMenuItem[] = [
    {
        title: 'Front Office',
        icon: Contact,
        children: items(
            'Admission Enquiry',
            'Visitor Book',
            'Phone Call Log',
            'Complaints',
            'Setup Front Office',
        ),
    },
    {
        title: 'Student Information',
        icon: GraduationCap,
        children: items(
            'Student Admission',
            'Student Details',
            'Online Admission',
            'Disabled Students',
            'Multi Class Students',
            'Student Categories',
            'Students Housing',
            'Disability',
        ),
    },
    {
        title: 'Fees Management',
        icon: Banknote,
        children: items(
            'Fees Collection',
            'Payments',
            'Fees Master',
            'Fees Group',
            'Fees Type',
            'Fees Discount',
            'Fees Reminder',
        ),
    },
    { title: 'Income', icon: HandCoins },
    { title: 'Expenses', icon: Wallet },
    {
        title: 'Examinations',
        icon: ClipboardCheck,
        children: [
            ...items(
                'Exam Group',
                'Schedule Exams',
                'Exam Results',
                'Admit Card',
                'Marks & Marksheet',
            ),
            {
                title: 'Online Examinations',
                children: items('Online Exam', 'Question Bank'),
            },
        ],
    },
    {
        title: 'Attendance',
        icon: BookOpenCheck,
        children: items(
            'Student Attendance',
            'Approve Leave',
            'Attendance Types',
        ),
    },
    {
        title: 'Academics',
        icon: BookOpen,
        children: items(
            'Class Timetable',
            'Teachers Timetable',
            'Assign Class Teacher',
            'Promote Students',
            'Subject Groups',
            'Subjects',
            'Classes',
            'Sections',
        ),
    },
    {
        title: 'Lesson Plan',
        icon: Album,
        children: items(
            'Manage Lesson Plan',
            'Manage Syllabus',
            'Lessons',
            'Topics',
        ),
    },
    {
        title: 'Calendar',
        icon: CalendarDays,
        children: items('Annual Calendar', 'Holidays'),
    },
    {
        title: 'Human Resource',
        icon: Users,
        children: items(
            'Staff Directory',
            'Staff Attendance',
            'Payroll',
            'Leave Requests',
            'Teachers Ratings',
            'Departments',
            'Designations',
            'Disabled Staffs',
        ),
    },
    {
        title: 'Communications',
        icon: MessagesSquare,
        children: items(
            'Notice Board',
            'Emails',
            'SMS',
            'Send Login Credentials',
            'Templates',
        ),
    },
    {
        title: 'Download Center',
        icon: Backpack,
        children: items(
            'Download / Share Content',
            'Video Tutorials',
            'Content Types',
        ),
    },
    { title: 'Homework & Assignments', icon: BookOpenCheck },
    {
        title: 'Library Management',
        icon: LibraryBig,
        children: items(
            'Book List',
            'Issue & Return',
            'Add Student',
            'Add Staff Member',
        ),
    },
    {
        title: 'Inventory Management',
        icon: Package,
        children: items(
            'Issue Item',
            'Add Item Stock',
            'Add Item',
            'Item Category',
            'Item Store',
            'Item Supplier',
        ),
    },
    {
        title: 'Transportation',
        icon: Bus,
        children: items(
            'Fee Master',
            'Pickup Points',
            'Routes',
            'Assign Routes',
            'Vehicles',
            'Route Pickup Points',
            'Student Transport Fees',
        ),
    },
    {
        title: 'Student CV',
        icon: IdCard,
        children: items('Build CV', 'Download CV'),
    },
    {
        title: 'Hostel',
        icon: House,
        children: items('Hostel Rooms', 'Room Types', 'Hostel Management'),
    },
    {
        title: 'Certificates',
        icon: Award,
        children: items(
            'Transfer Certificate',
            'Student Certificate',
            'Generate Certificate',
            'Student ID Card',
            'Generate Student ID Card',
            'Staff ID Card',
            'Generate Staff ID Card',
        ),
    },
    {
        title: 'Front CMS',
        icon: School,
        children: items(
            'Events',
            'Gallery',
            'News',
            'Media Manager',
            'Pages',
            'Menus',
            'Banners and Sliders',
            'FAQs',
            'Carousels',
        ),
    },
    {
        title: 'Alumni',
        icon: Users,
        children: items('Manage Alumni', 'Alumni Events'),
    },
    {
        title: 'Reports',
        icon: FileChartColumn,
        children: items(
            'Student Information',
            'Finance',
            'Attendance',
            'Examinations',
            'Online Examinations',
            'Lesson Plan',
            'Human Resource',
            'Homework',
            'Library',
            'Inventory & Transport',
            'Hostel',
            'Alumni',
            'User Logs',
            'Audit Trail Report',
        ),
    },
    {
        title: 'System Settings',
        icon: Settings2,
        children: items(
            'General Settings',
            'Session Settings',
            'Notification Settings',
            'SMS Settings',
            'Email Settings',
            'Payment Methods',
            'Print Header & Footer',
            'Front CMS Settings',
            'Roles & Permissions',
            'Backup & Restore',
            'Languages',
            'Currency',
            'Users Settings',
            'Addons',
            'Modules',
            'Thermal Print',
            'WhatsApp Settings',
            'Branches',
            'Mobile App',
            'Custom Fields',
            'Authentication Settings',
            'System Fields',
            'Student Profiles',
            'Online Admission Settings',
            'File Types Settings',
            'Sidebar Menu Settings',
            'System Update',
        ),
    },
];

export function filterSchoolNavigation(
    nodes: SchoolMenuItem[],
    query: string,
): SchoolMenuItem[] {
    const term = query.trim().toLowerCase();
    if (!term) return nodes;
    return nodes.flatMap((node) => {
        if (node.title.toLowerCase().includes(term)) return [node];
        const children = node.children
            ? filterSchoolNavigation(node.children, term)
            : [];
        return children.length ? [{ ...node, children }] : [];
    });
}
