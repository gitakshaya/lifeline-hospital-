// Fill these in after deploying backend/Code.gs as a Web App
export const API_URL = 'https://script.google.com/macros/s/AKfycbyb87P2Nu-Gy7rHSHMNAv0fcl5MWK7loyTVzey2dxfhX27_VsLoIKOggxoB7vy1bBy4/exec';
export const API_TOKEN = '8f74d84eee724355aff2a807ff23be22'; // must match TOKEN in Script Properties

export const HOSPITAL = {
  name: 'Lifeline Hospital',
  tagline: 'Hospital & Critical Care Unit · Akola',
  emergencyNumber: '+919028826843', // replace with your 24x7 emergency number
  ambulanceNumber: '102',
  // Zero-cost Direct UPI / PhonePe details (₹0 gateway fee)
  upiId: 'lifelinehospital@ybl',    // replace with your hospital's verified UPI VPA
  upiPayeeName: 'Lifeline Hospital',
  // Optional fallback if you also use Razorpay
  razorpayKeyId: 'rzp_test_XXXXXXXXXXXX',
};

// Default payment gateway: 'upi_direct' (₹0 fee) | 'phonepe_pg' (PhonePe Business PG) | 'razorpay'
export const DEFAULT_PAYMENT_METHOD = 'upi_direct';

// Optional local LAN SQLite sync server (from backend/hospital_db_server.py)
export const LOCAL_DB_SYNC_URL = ''; // e.g. 'http://192.168.1.10:8000'

// Logo banner (2576 x 1298)
export const BANNER = require('../assets/banner.jpg');
export const BANNER_RATIO = 2576 / 1298;
