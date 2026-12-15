

export const demoStats = [
  {
    label: 'Scheduled Flights',
    value: '06',
    change: 'Preview records',
    tone: 'neutral',
    icon: 'Plane',
  },
  {
    label: 'Registered Passengers',
    value: '04',
    change: 'Preview records',
    tone: 'neutral',
    icon: 'Users',
  },
  {
    label: 'Aircraft in Fleet',
    value: '03',
    change: 'Preview records',
    tone: 'neutral',
    icon: 'PlaneTakeoff',
  },
  {
    label: 'Airport Employees',
    value: '03',
    change: 'Preview records',
    tone: 'neutral',
    icon: 'BriefcaseBusiness',
  },
];

export const demoFlights = [
  {
    id: 'demo-1',
    flight_number: 'MS 204',
    airline: 'EgyptAir',
    destination: 'Cairo (CAI)',
    departure_time: '08:30',
    arrival_time: '09:25',
    gate: 'A04',
    status: 'Boarding',
  },
  {
    id: 'demo-2',
    flight_number: 'SV 118',
    airline: 'Saudia',
    destination: 'Jeddah (JED)',
    departure_time: '09:10',
    arrival_time: '11:45',
    gate: 'B02',
    status: 'Scheduled',
  },
  {
    id: 'demo-3',
    flight_number: 'QR 762',
    airline: 'Qatar Airways',
    destination: 'Doha (DOH)',
    departure_time: '10:15',
    arrival_time: '12:40',
    gate: 'A01',
    status: 'Delayed',
  },
  {
    id: 'demo-4',
    flight_number: 'MS 310',
    airline: 'EgyptAir',
    destination: 'Luxor (LXR)',
    departure_time: '11:40',
    arrival_time: '13:05',
    gate: 'C03',
    status: 'Scheduled',
  },
  {
    id: 'demo-5',
    flight_number: 'TK 691',
    airline: 'Turkish Airlines',
    destination: 'Istanbul (IST)',
    departure_time: '12:20',
    arrival_time: '15:10',
    gate: 'B05',
    status: 'Departed',
  },
];

export const demoPassengers = [
  {
    id: 'P-1001',
    full_name: 'Olivia Bennett',
    passport_number: 'UK7845129',
    nationality: 'British',
    email: 'olivia.b@example.com',
  },
  {
    id: 'P-1002',
    full_name: 'Omar Hassan',
    passport_number: 'EG2384910',
    nationality: 'Egyptian',
    email: 'omar.h@example.com',
  },
  {
    id: 'P-1003',
    full_name: 'Lucas Martin',
    passport_number: 'FR9012754',
    nationality: 'French',
    email: 'lucas.m@example.com',
  },
  {
    id: 'P-1004',
    full_name: 'Sara Al-Farsi',
    passport_number: 'SA6284103',
    nationality: 'Saudi',
    email: 'sara.f@example.com',
  },
];

export const demoEmployees = [
  {
    id: 'EMP-001',
    full_name: 'Daniel Morgan',
    job_title: 'Airport Operations Manager',
    airport_id: 'MNS',
    hire_date: '2021-03-12',
    salary: 4800,
  },
  {
    id: 'EMP-002',
    full_name: 'Mariam Adel',
    job_title: 'Flight Operations Officer',
    airport_id: 'MNS',
    hire_date: '2022-08-01',
    salary: 2900,
  },
  {
    id: 'EMP-003',
    full_name: 'Youssef Nabil',
    job_title: 'Ground Services Supervisor',
    airport_id: 'MNS',
    hire_date: '2023-01-18',
    salary: 2650,
  },
];

export const demoBookings = [
  {
    id: 'BK-78021',
    booking_reference: 'BK-78021',
    passenger_id: 'P-1001',
    booking_date: '2026-12-04',
    status: 'Confirmed',
  },
  {
    id: 'BK-78022',
    booking_reference: 'BK-78022',
    passenger_id: 'P-1002',
    booking_date: '2026-12-04',
    status: 'Pending',
  },
  {
    id: 'BK-78023',
    booking_reference: 'BK-78023',
    passenger_id: 'P-1003',
    booking_date: '2026-12-05',
    status: 'Confirmed',
  },
];
