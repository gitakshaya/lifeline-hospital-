// Fill these in after deploying backend/Code.gs as a Web App
export const API_URL = 'https://script.google.com/macros/s/AKfycbyb87P2Nu-Gy7rHSHMNAv0fcl5MWK7loyTVzey2dxfhX27_VsLoIKOggxoB7vy1bBy4/exec';
export const API_TOKEN = '8f74d84eee724355aff2a807ff23be22'; // must match TOKEN in Script Properties

export const HOSPITAL = {
  name: 'Lifeline Hospital',
  tagline: 'Hospital & Critical Care Unit',
  address: 'Kedia Plot, Beside Rathi Pedewala, Akola',
  emergencyNumber: '+919028726843',
  emergencyDisplay: '9028726843',
  ambulanceNumber: '102',
  // Zero-cost Direct UPI / PhonePe details (₹0 gateway fee)
  upiId: 'lifelinehospital@ybl', // replace with your hospital's verified UPI VPA
  upiPayeeName: 'Lifeline Hospital Akola',
  razorpayKeyId: 'rzp_test_XXXXXXXXXXXX',
};

export const DOCTORS = [
  {
    name: 'Dr. Neha S. Agrawal (Sharma)',
    degree: 'MBBS, MD Medicine (AIIMS)',
    role: 'Consultant Physician',
    specialty: 'Diabetes, Infection, Blood Pressure, Thyroid',
  },
  {
    name: 'Dr. Sumit K. Agrawal',
    degree: 'MBBS, MD (J.J. Hospital, Mumbai)',
    role: 'Consultant Intensivist',
    specialty: 'ICU Physician & Critical Care',
  },
];

export const DEFAULT_FACILITIES = [
  { icon: '🛏️', name: 'Special Room', description: 'Private air-conditioned rooms with attendant facility.', motion: 'bob' },
  { icon: '🛌', name: 'Twin Sharing Room', description: 'Comfortable twin-sharing in-patient rooms.', motion: 'sway' },
  { icon: '🏥', name: 'Sharing Room', description: 'Clean, affordable general ward and sharing beds.', motion: 'bob' },
  { icon: '🚨', name: '24×7 Emergency Care', description: 'Round-the-clock emergency & critical care unit.', motion: 'alarm' },
  { icon: '🔬', name: 'Pathology & Lab Services', description: 'In-house diagnostic pathology and quick reports.', motion: 'tilt' },
  { icon: '🩻', name: 'X-Ray & Diagnostic Services', description: 'Digital X-Ray and rapid bedside imaging.', motion: 'scan' },
  { icon: '💊', name: 'In-house Pharmacy', description: '24-hour hospital pharmacy with genuine medicines.', motion: 'wob' },
  { icon: '🛡️', name: 'Mediclaim Facility', description: 'Cashless TPA & Mediclaim pre-authorization desk.', motion: 'bob' },
];

// Default payment gateway: 'upi_direct' (₹0 fee) | 'phonepe_pg' (PhonePe Business PG) | 'razorpay'
export const DEFAULT_PAYMENT_METHOD = 'upi_direct';

// Optional local LAN SQLite sync server (from backend/hospital_db_server.py)
export const LOCAL_DB_SYNC_URL = '';

// Logo banner (2576 x 1298)
export const BANNER = require('../assets/banner.jpg');
export const BANNER_RATIO = 2576 / 1298;
