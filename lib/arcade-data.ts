export interface Facility {
  id: 'turf' | 'badm' | 'pick' | 'bowl';
  name: string;
  startMin: number;
  endMin: number;
  slotDuration: number; // in minutes
  offPeakPrice: number;
  peakPrice: number;
  desc: string;
  unit: string;
  colorClass: string;
  badgeBg: string;
  badgeText: string;
  icon: string;
  features: string[];
}

export interface EquipmentItem {
  id: string;
  name: string;
  price: number;
  facility: 'turf' | 'badm' | 'pick' | 'bowl';
  unit: string;
}

export interface AcademyBatch {
  days: string;
  time: string;
  coach: string;
}

export interface AcademySport {
  key: string;
  name: string;
  colorClass: string;
  minAge: number;
  maxAge: number;
  monthlyFee: number;
  batches: AcademyBatch[];
  icon: string;
  equipmentRequired: string;
}

export interface BookingRecord {
  id: string;
  facilityId: 'turf' | 'badm' | 'pick' | 'bowl';
  dateIso: string;
  startMin: number;
  endMin: number;
  amount: number;
  paid: number;
  isDeposit?: boolean;
  status: 'confirmed' | 'cancelled';
  phone: string;
  customerName?: string;
  isWalkIn?: boolean;
  createdAt: number;
  equipment: EquipmentItem[];
  keys: string[];
}

export interface AcademyEnrolment {
  id: string;
  sportKey: string;
  batchIndex: number;
  studentName: string;
  age: number;
  guardianPhone: string;
  plan: 'monthly' | 'quarterly';
  paid: number;
  enrolledAt: number;
}

export interface StudentNote {
  id: string;
  studentId: string;
  dateIso: string;
  coachName: string;
  text: string;
  tag: 'Technical' | 'Fitness' | 'Match Play' | 'General';
}

export interface ActiveHold {
  facilityId: 'turf' | 'badm' | 'pick' | 'bowl';
  dateIso: string;
  startMin: number;
  endMin: number;
  amount: number;
  equipment: EquipmentItem[];
  expiresAt: number;
  keys: string[];
}

export const FACILITIES: Record<string, Facility> = {
  turf: {
    id: 'turf',
    name: '360 Cricket Turf',
    startMin: 360, // 6:00 AM
    endMin: 1380, // 11:00 PM
    slotDuration: 60,
    offPeakPrice: 800,
    peakPrice: 1400,
    desc: 'Floodlit 5-a-side and box cricket pitch. High-grade turf with boundary netting, open till 11 PM.',
    unit: 'hour',
    colorClass: 'bg-[#1a3a3a] text-white',
    badgeBg: '#1a3a3a',
    badgeText: '#ffffff',
    icon: '🏏',
    features: ['5-a-side pitch', 'Floodlights', 'Stumps & Scoreboard', 'Boundary Netting']
  },
  badm: {
    id: 'badm',
    name: 'Badminton Hall',
    startMin: 360, // 6:00 AM
    endMin: 1320, // 10:00 PM
    slotDuration: 60,
    offPeakPrice: 300,
    peakPrice: 450,
    desc: 'Indoor wooden sprung courts with tournament lighting. Rackets and shuttles at the desk.',
    unit: 'hour',
    colorClass: 'bg-[#ff4d8b] text-white',
    badgeBg: '#ff4d8b',
    badgeText: '#ffffff',
    icon: '🏸',
    features: ['Sprung Wood Floor', 'LED Glare-free Lighting', 'Racket Rental', 'Changing Rooms']
  },
  pick: {
    id: 'pick',
    name: 'Pickleball Court',
    startMin: 360, // 6:00 AM
    endMin: 1320, // 10:00 PM
    slotDuration: 60,
    offPeakPrice: 400,
    peakPrice: 600,
    desc: 'Pro cushioned paddle court for doubles and singles. Beginner-friendly with loaner paddles.',
    unit: 'hour',
    colorClass: 'bg-[#b8a4ed] text-[#0a0a0a]',
    badgeBg: '#b8a4ed',
    badgeText: '#0a0a0a',
    icon: '🏓',
    features: ['Cushioned Acrylic', 'Official Net Height', 'Paddles on Rent', 'Coaching Available']
  },
  bowl: {
    id: 'bowl',
    name: 'Bowling Machine',
    startMin: 960, // 4:00 PM
    endMin: 1320, // 10:00 PM
    slotDuration: 30,
    offPeakPrice: 500,
    peakPrice: 700,
    desc: 'Automated 2-wheel cricket bowling machine with speed & swing controls in 30-min nets.',
    unit: '30 min',
    colorClass: 'bg-[#ffb084] text-[#0a0a0a]',
    badgeBg: '#ffb084',
    badgeText: '#0a0a0a',
    icon: '🎯',
    features: ['Up to 140 km/h', 'In-swing & Out-swing', 'Spin Options', 'Speed Gun']
  }
};

export const EQUIPMENT_CATALOG: EquipmentItem[] = [
  // Turf
  { id: 'bat-english', name: 'English Willow Cricket Bat', price: 150, facility: 'turf', unit: 'per session' },
  { id: 'bat-kashmir', name: 'Kashmir Willow Tennis Bat', price: 80, facility: 'turf', unit: 'per session' },
  { id: 'balls-tennis-3', name: 'Heavy Tennis Balls (Pack of 3)', price: 120, facility: 'turf', unit: 'take-home' },
  { id: 'pads-gloves', name: 'Batting Pads & Gloves Set', price: 150, facility: 'turf', unit: 'per session' },
  // Badminton
  { id: 'racket-carbon', name: 'Yonex Carbonex Racket', price: 80, facility: 'badm', unit: 'per session' },
  { id: 'shuttle-mavis', name: 'Yonex Mavis 350 Shuttles (Pack of 3)', price: 150, facility: 'badm', unit: 'take-home' },
  { id: 'court-shoes', name: 'Non-Marking Shoes (Any size)', price: 100, facility: 'badm', unit: 'per session' },
  // Pickleball
  { id: 'paddle-set', name: 'Pro Carbon Paddle Pair + 2 Balls', price: 120, facility: 'pick', unit: 'per session' },
  { id: 'balls-pickle', name: 'USAPA Outdoor Balls (Pack of 3)', price: 90, facility: 'pick', unit: 'take-home' },
  // Bowling
  { id: 'dimple-balls', name: 'Bowling Machine Dimple Balls (30 pack)', price: 100, facility: 'bowl', unit: 'per session' },
  { id: 'safety-gear', name: 'Full Safety Kit (Helmet + Thigh Guard)', price: 100, facility: 'bowl', unit: 'per session' }
];

export const ACADEMY_SPORTS: AcademySport[] = [
  {
    key: 'bask',
    name: 'Basketball',
    colorClass: 'bg-[#ff4d8b] text-white',
    minAge: 8,
    maxAge: 16,
    monthlyFee: 1800,
    icon: '🏀',
    equipmentRequired: 'Basketball shoes, Academy jersey',
    batches: [
      { days: 'Mon, Wed, Fri', time: '5:00 – 6:30 PM', coach: 'Coach Vikram Rao' },
      { days: 'Sat, Sun', time: '7:00 – 8:30 AM', coach: 'Coach Vikram Rao' }
    ]
  },
  {
    key: 'foot',
    name: 'Football',
    colorClass: 'bg-[#1a3a3a] text-white',
    minAge: 6,
    maxAge: 17,
    monthlyFee: 1500,
    icon: '⚽',
    equipmentRequired: 'Studs / turf shoes, shin guards',
    batches: [
      { days: 'Tue, Thu, Sat', time: '5:00 – 6:30 PM', coach: 'Coach Tariq Khan' },
      { days: 'Sat, Sun', time: '6:30 – 8:00 AM', coach: 'Coach Tariq Khan' }
    ]
  },
  {
    key: 'cric',
    name: 'Cricket Academy',
    colorClass: 'bg-[#b8a4ed] text-[#0a0a0a]',
    minAge: 8,
    maxAge: 18,
    monthlyFee: 2000,
    icon: '🏏',
    equipmentRequired: 'Cricket whites, personal kit bag',
    batches: [
      { days: 'Mon to Fri', time: '4:30 – 6:00 PM', coach: 'Coach S. K. Sharma' },
      { days: 'Sat, Sun', time: '7:00 – 9:00 AM', coach: 'Coach S. K. Sharma' }
    ]
  },
  {
    key: 'skat',
    name: 'Speed & Roller Skating',
    colorClass: 'bg-[#ffb084] text-[#0a0a0a]',
    minAge: 5,
    maxAge: 14,
    monthlyFee: 1200,
    icon: '🛼',
    equipmentRequired: 'Quad or Inline skates, helmet & wrist pads',
    batches: [
      { days: 'Mon, Wed, Fri', time: '6:00 – 7:00 PM', coach: 'Coach Ananya Sen' }
    ]
  },
  {
    key: 'badm',
    name: 'Badminton Coaching',
    colorClass: 'bg-[#e8b94a] text-[#0a0a0a]',
    minAge: 7,
    maxAge: 40,
    monthlyFee: 1600,
    icon: '🏸',
    equipmentRequired: 'Badminton racket, non-marking shoes',
    batches: [
      { days: 'Tue, Thu', time: '6:30 – 8:00 PM', coach: 'Coach Pradeep Nair' },
      { days: 'Sat', time: '5:00 – 7:00 PM', coach: 'Coach Pradeep Nair' }
    ]
  }
];

// Utility functions
export const formatTime = (minutes: number): string => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const ampm = h >= 12 ? 'PM' : 'AM';
  const displayH = ((h + 11) % 12) + 1;
  return `${displayH}:${String(m).padStart(2, '0')} ${ampm}`;
};

export const formatIsoDate = (d: Date): string => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getDaysList = (count = 9): Date[] => {
  return Array.from({ length: count }, (_, i) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + i);
    return d;
  });
};

export const getDayLabel = (date: Date, index: number): string => {
  if (index === 0) return 'Today';
  if (index === 1) return 'Tomorrow';
  return date.toLocaleDateString('en-IN', { weekday: 'short' });
};

export const formatCurrency = (n: number): string => {
  return '₹' + n.toLocaleString('en-IN');
};

export const stringHash = (str: string): number => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return hash;
};

export const getSlotsForFacility = (facId: string): number[] => {
  const fac = FACILITIES[facId];
  if (!fac) return [];
  const list: number[] = [];
  for (let m = fac.startMin; m + fac.slotDuration <= fac.endMin; m += fac.slotDuration) {
    list.push(m);
  }
  return list;
};

export const isPeakSlot = (facId: string, date: Date, minutes: number): boolean => {
  const fac = FACILITIES[facId];
  if (!fac) return false;
  const isWeekend = date.getDay() === 0 || date.getDay() === 6;
  const isEveningPeak = minutes >= 1020 && minutes < 1320; // 5 PM to 10 PM
  return isWeekend || isEveningPeak;
};

export const getSlotPrice = (facId: string, date: Date, minutes: number): number => {
  const fac = FACILITIES[facId];
  if (!fac) return 0;
  return isPeakSlot(facId, date, minutes) ? fac.peakPrice : fac.offPeakPrice;
};

export const getSlotKey = (facId: string, dateIso: string, minutes: number): string => {
  return `${facId}|${dateIso}|${minutes}`;
};

export const getRefundPercentage = (booking: BookingRecord): number => {
  const [facId, dateStr, minStr] = booking.keys[0]?.split('|') || [];
  if (!dateStr || !minStr) return 0;
  const targetDate = new Date(`${dateStr}T00:00:00`);
  targetDate.setMinutes(Number(minStr));
  const diffHours = (targetDate.getTime() - Date.now()) / (1000 * 60 * 60);
  if (diffHours >= 24) return 100;
  if (diffHours >= 6) return 50;
  return 0;
};

// Initial realistic seed generator
export const getInitialSeedData = () => {
  const today = new Date();
  const todayIso = formatIsoDate(today);
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowIso = formatIsoDate(tomorrow);

  const initialBookings: BookingRecord[] = [
    {
      id: 'AR1042',
      facilityId: 'turf',
      dateIso: todayIso,
      startMin: 1140, // 7:00 PM
      endMin: 1200, // 8:00 PM
      amount: 1400,
      paid: 1400,
      status: 'confirmed',
      phone: '9876543210',
      customerName: 'Aarav Patel',
      createdAt: Date.now() - 3600000 * 4,
      equipment: [
        { id: 'bat-english', name: 'English Willow Cricket Bat', price: 150, facility: 'turf', unit: 'per session' }
      ],
      keys: [`turf|${todayIso}|1140`]
    },
    {
      id: 'AR1088',
      facilityId: 'badm',
      dateIso: todayIso,
      startMin: 1200, // 8:00 PM
      endMin: 1260, // 9:00 PM
      amount: 450,
      paid: 450,
      status: 'confirmed',
      phone: '9876543210',
      customerName: 'Aarav Patel',
      createdAt: Date.now() - 3600000 * 8,
      equipment: [
        { id: 'racket-carbon', name: 'Yonex Carbonex Racket', price: 80, facility: 'badm', unit: 'per session' }
      ],
      keys: [`badm|${todayIso}|1200`]
    },
    {
      id: 'AR2015',
      facilityId: 'pick',
      dateIso: tomorrowIso,
      startMin: 1080, // 6:00 PM
      endMin: 1140, // 7:00 PM
      amount: 600,
      paid: 300,
      isDeposit: true,
      status: 'confirmed',
      phone: '9811223344',
      customerName: 'Rhea Sen',
      createdAt: Date.now() - 3600000 * 12,
      equipment: [],
      keys: [`pick|${tomorrowIso}|1080`]
    }
  ];

  const initialEnrolments: AcademyEnrolment[] = [
    {
      id: 'RC4401',
      sportKey: 'cric',
      batchIndex: 0,
      studentName: 'Kabir Mehta',
      age: 12,
      guardianPhone: '9876543210',
      plan: 'monthly',
      paid: 2000,
      enrolledAt: Date.now() - 86400000 * 3
    },
    {
      id: 'RC4402',
      sportKey: 'foot',
      batchIndex: 0,
      studentName: 'Devansh Sharma',
      age: 10,
      guardianPhone: '9822334455',
      plan: 'quarterly',
      paid: 4275,
      enrolledAt: Date.now() - 86400000 * 5
    },
    {
      id: 'RC4403',
      sportKey: 'badm',
      batchIndex: 1,
      studentName: 'Ananya Gupta',
      age: 14,
      guardianPhone: '9833445566',
      plan: 'monthly',
      paid: 1600,
      enrolledAt: Date.now() - 86400000 * 2
    }
  ];

  const initialNotes: Record<string, StudentNote[]> = {
    'RC4401': [
      {
        id: 'n1',
        studentId: 'RC4401',
        dateIso: todayIso,
        coachName: 'Coach S. K. Sharma',
        text: 'Outstanding forward defence against pace. Worked on high elbow follow-through.',
        tag: 'Technical'
      }
    ],
    'RC4402': [
      {
        id: 'n2',
        studentId: 'RC4402',
        dateIso: todayIso,
        coachName: 'Coach Tariq Khan',
        text: 'Excellent stamina during 5v5 drills. Ball control on first touch is progressing well.',
        tag: 'Fitness'
      }
    ]
  };

  const initialAttendance: Record<string, boolean> = {
    [`${todayIso}|RC4401`]: true,
    [`${todayIso}|RC4402`]: true
  };

  const initialBlocks: Record<string, boolean> = {
    [`turf|${todayIso}|960`]: true, // 4 PM turf closed for academy batch
    [`turf|${todayIso}|1020`]: true // 5 PM turf closed for academy batch
  };

  return {
    initialBookings,
    initialEnrolments,
    initialNotes,
    initialAttendance,
    initialBlocks
  };
};
