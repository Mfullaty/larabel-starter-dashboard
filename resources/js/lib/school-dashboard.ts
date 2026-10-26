// Preview records only: replace with server props when school modules are connected.
export const SCHOOL_PREVIEW = {
    school: 'Westbridge School',
    students: '1,248',
    staff: '86',
    classes: '42',
    attendance: '94.2%',
    admissions: [
        {
            name: 'Amelia Thompson',
            initials: 'AT',
            year: 'Year 8',
            date: '26 Oct',
            status: 'Accepted',
        },
        {
            name: 'Oliver Williams',
            initials: 'OW',
            year: 'Year 10',
            date: '26 Oct',
            status: 'In review',
        },
        {
            name: 'Isla Campbell',
            initials: 'IC',
            year: 'Year 7',
            date: '25 Oct',
            status: 'Accepted',
        },
        {
            name: 'Noah Anderson',
            initials: 'NA',
            year: 'Year 9',
            date: '25 Oct',
            status: 'Pending',
        },
        {
            name: 'Freya Mitchell',
            initials: 'FM',
            year: 'Year 11',
            date: '24 Oct',
            status: 'Accepted',
        },
    ],
    notices: [
        {
            initials: 'JD',
            name: 'Jane Davis',
            role: 'Head teacher',
            text: 'A great start to the new half term. Thank you, everyone.',
            time: '20 min',
        },
        {
            initials: 'ML',
            name: 'Marcus Lee',
            role: 'Academics',
            text: 'The updated assessment timetable is ready for review.',
            time: '1 hr',
        },
        {
            initials: 'SP',
            name: 'Sophie Patel',
            role: 'School office',
            text: 'Parent consultations take place this Friday.',
            time: '2 hr',
        },
        {
            initials: 'JW',
            name: 'James Wilson',
            role: 'Library',
            text: 'New titles have arrived in the school library.',
            time: '3 hr',
        },
    ],
    collections: [
        {
            name: 'Amelia Thompson',
            year: 'Year 8',
            amount: '£1,250',
            method: 'Bank transfer',
            status: 'Paid',
        },
        {
            name: 'Oliver Williams',
            year: 'Year 10',
            amount: '£1,480',
            method: 'Card payment',
            status: 'Paid',
        },
        {
            name: 'Isla Campbell',
            year: 'Year 7',
            amount: '£1,180',
            method: 'Bank transfer',
            status: 'Pending',
        },
        {
            name: 'Noah Anderson',
            year: 'Year 9',
            amount: '£1,350',
            method: 'Card payment',
            status: 'Paid',
        },
    ],
};
export const ADMISSION_BREAKDOWN = [
    { label: 'Accepted', value: 24, token: 'chart-1' },
    { label: 'Pending', value: 8, token: 'chart-2' },
    { label: 'In review', value: 6, token: 'chart-3' },
    { label: 'Declined', value: 2, token: 'chart-4' },
] as const;
export const ATTENDANCE_SERIES = {
    Week: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
        students: [89, 94, 92, 97, 94],
        staff: [93, 92, 97, 95, 98],
    },
    Month: {
        labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
        students: [90, 94, 92, 96],
        staff: [95, 93, 97, 96],
    },
    Term: {
        labels: ['Sep', 'Oct', 'Nov', 'Dec'],
        students: [91, 94, 96, 95],
        staff: [94, 96, 95, 98],
    },
};
export type DashboardPeriod = keyof typeof ATTENDANCE_SERIES;
export const FINANCE_SERIES = {
    Week: {
        total: '£24,680',
        change: '+12.4%',
        values: [24, 42, 31, 55, 41, 70, 85],
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    },
    Month: {
        total: '£42,580',
        change: '+14.6%',
        values: [25, 40, 32, 52, 46, 65, 78],
        labels: ['01', '05', '10', '15', '20', '25', '30'],
    },
    Term: {
        total: '£128,450',
        change: '+18.2%',
        values: [15, 30, 28, 50, 43, 75, 90],
        labels: ['Sep', '', 'Oct', '', 'Nov', '', 'Dec'],
    },
};
