/**
 * Google Apps Script backend for Lifeline Hospital (v10 — Security Hardened).
 * Deploy as: Web app, Execute as "Me", Access "Anyone".
 *
 * EASY SETUP / UPGRADE:
 * Open your Google Sheet > Extensions > Apps Script, replace Code.gs with this file,
 * select "setupSheet" in the dropdown and press Run.
 * Safe to re-run on an existing sheet: it only adds missing tabs and Script Properties
 * (including a new ADMIN_TOKEN) without deleting existing data.
 *
 * Script Properties (Project Settings > Script properties):
 *   TOKEN                 public app token (matches API_TOKEN in src/config.js)
 *   ADMIN_TOKEN           staff-only secret for Billing, TPA Pre-Auth, AuditLog & UPI verification (NEVER put in config.js)
 *   SHEET_ID              Google Sheet ID
 *   DRIVE_FOLDER_ID       Private Drive folder for customer photos
 *   PHONEPE_MERCHANT_ID   PhonePe Business Merchant ID
 *   PHONEPE_SALT_KEY      PhonePe Salt Key
 *   PHONEPE_SALT_INDEX    usually "1"
 *   PHONEPE_ENV           "SANDBOX" or "PROD"
 *   RAZORPAY_KEY_ID       optional Razorpay fallback
 *   RAZORPAY_SECRET       optional Razorpay secret
 *   PLACES_API_KEY        Google Places API (New) key
 *   PLACE_ID              Hospital Google Place ID
 *   AADHAAR_SALT          random string for hashing Aadhaar
 *   STORE_FULL_AADHAAR    "false" (default — keep false for privacy compliance)
 */

function P(k) { return PropertiesService.getScriptProperties().getProperty(k); }
function sheet(name) { return SpreadsheetApp.openById(P('SHEET_ID')).getSheetByName(name); }

/* ---------- Formula-Injection Sanitizer ---------- */
function safeCell(v) {
  if (v === null || v === undefined) return '';
  if (typeof v === 'number' || typeof v === 'boolean' || v instanceof Date) return v;
  const s = String(v);
  // Prefix leading =, +, -, @, tab, or CR with a single quote so Sheets never executes formulas
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}

function safeRow(arr) {
  return arr.map(safeCell);
}

function rows(name) {
  const sh = sheet(name);
  if (!sh) return [];
  const v = sh.getDataRange().getValues();
  if (v.length < 2) return [];
  const h = v.shift();
  return v.filter(r => r.join('') !== '').map(r => {
    const o = {}; h.forEach((k, i) => o[k] = r[i]); return o;
  });
}

function logAudit(moduleName, actionText, actor) {
  try {
    const sh = sheet('AuditLog');
    if (sh) sh.appendRow(safeRow([new Date(), actor || 'App', moduleName, actionText]));
  } catch (e) {}
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const req = JSON.parse(e.postData.contents);

    // Separate Admin-only actions (require ADMIN_TOKEN)
    const adminHandlers = {
      verifyUpiPayment: () => verifyUpiPayment(req.paymentId),
      /* Billing & TPA module commented out
      getBills: () => rows('Bills').reverse(),
      saveBill: () => saveBill(req.bill),
      markBillPaid: () => markBillPaid(req.billId, req.paymentRef),
      getPreAuths: () => rows('PreAuths').reverse(),
      savePreAuth: () => savePreAuth(req.claim),
      updatePreAuthStatus: () => updatePreAuthStatus(req.claimId, req.status, req.approvedAmount),
      */
      getAuditLogs: () => rows('AuditLog').reverse().slice(0, 100),
    };

    if (adminHandlers[req.action]) {
      const adminToken = P('ADMIN_TOKEN');
      if (!adminToken || req.adminToken !== adminToken) {
        return out(false, 'Unauthorized: valid staff admin token required');
      }
      return out(true, adminHandlers[req.action]());
    }

    // Public patient-facing actions (require standard TOKEN)
    if (req.token !== P('TOKEN')) return out(false, 'Unauthorized');

    const publicHandlers = {
      getFacilities: () => rows('Facilities'),
      getPlans: () => rows('Plans'),
      getGallery: () => rows('Gallery'),
      getReviews: () => getReviews(),
      validateDiscount: () => validateDiscount(req.code, Number(req.amount)),
      registerCustomer: () => registerCustomer(req.customer),
      getIdCard: () => getIdCard(req.idNumber),

      // Zero-cost Direct UPI / PhonePe Intent
      createUpiOrder: () => createUpiOrder(req),
      submitUpiPayment: () => submitUpiPayment(req),

      // PhonePe Business Payment Gateway
      createPhonePeOrder: () => createPhonePeOrder(req),
      checkPhonePeStatus: () => checkPhonePeStatus(req),

      // Optional Razorpay fallback
      createOrder: () => createOrder(req),
      confirmPayment: () => confirmPayment(req),
    };

    const h = publicHandlers[req.action];
    if (!h) return out(false, 'Unknown action');
    return out(true, h());
  } catch (err) {
    return out(false, String(err.message || err));
  } finally {
    lock.releaseLock();
  }
}

function out(ok, data) {
  const body = ok ? { ok: true, data: data } : { ok: false, error: data };
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}

/* ---------- Google reviews (cached 6h) ---------- */
function getReviews() {
  const cache = CacheService.getScriptCache();
  const hit = cache.get('reviews');
  if (hit) return JSON.parse(hit);
  const res = UrlFetchApp.fetch('https://places.googleapis.com/v1/places/' + P('PLACE_ID'), {
    headers: { 'X-Goog-Api-Key': P('PLACES_API_KEY'), 'X-Goog-FieldMask': 'rating,userRatingCount,reviews' },
    muteHttpExceptions: true,
  });
  const j = JSON.parse(res.getContentText());
  if (res.getResponseCode() !== 200) throw new Error('Places API error');
  const data = {
    rating: j.rating, total: j.userRatingCount,
    reviews: (j.reviews || []).map(r => ({
      rating: r.rating, text: r.text && r.text.text, when: r.relativePublishTimeDescription,
    })),
  };
  cache.put('reviews', JSON.stringify(data), 21600);
  return data;
}

/* ---------- Discounts ---------- */
function findDiscount(code, amount) {
  if (!code) return { discount: 0, final: amount };
  const sh = sheet('Discounts');
  const v = sh.getDataRange().getValues();
  const h = v[0];
  for (let i = 1; i < v.length; i++) {
    const r = {}; h.forEach((k, j) => r[k] = v[i][j]);
    if (String(r.code).toUpperCase() !== String(code).toUpperCase()) continue;
    if (String(r.active).toUpperCase() !== 'TRUE') throw new Error('Code is not active');
    if (r.expiry && new Date(r.expiry) < new Date()) throw new Error('Code has expired');
    if (r.maxUses && Number(r.used || 0) >= Number(r.maxUses)) throw new Error('Code usage limit reached');
    if (r.minAmount && amount < Number(r.minAmount)) throw new Error('Minimum amount is Rs ' + r.minAmount);
    let d = r.type === 'PERCENT' ? Math.round(amount * Number(r.value) / 100) : Number(r.value);
    d = Math.min(d, amount);
    return { discount: d, final: amount - d, row: i + 1, usedCol: h.indexOf('used') + 1, used: Number(r.used || 0) };
  }
  throw new Error('Invalid discount code');
}

function validateDiscount(code, amount) {
  const d = findDiscount(code, amount);
  return { discount: d.discount, final: d.final };
}

function planById(id) {
  const p = rows('Plans').filter(x => String(x.id) === String(id))[0];
  if (!p) throw new Error('Plan not found');
  return p;
}

function markCustomerPaymentStatus(customerId, status) {
  const sh = sheet('Customers');
  const v = sh.getDataRange().getValues();
  const h = v[0];
  for (let i = 1; i < v.length; i++) {
    if (v[i][h.indexOf('customerId')] === customerId) {
      sh.getRange(i + 1, h.indexOf('paymentStatus') + 1).setValue(safeCell(status));
      break;
    }
  }
}

/* ---------- 1) Zero-Cost Direct UPI / PhonePe Intent ---------- */
function createUpiOrder(req) {
  const plan = planById(req.planId);
  const d = findDiscount(req.code, Number(plan.price));
  const orderId = 'UPI' + Date.now().toString().slice(-8);
  return { orderId: orderId, amount: d.final, discount: d.discount };
}

function submitUpiPayment(req) {
  const plan = planById(req.planId);
  const d = findDiscount(req.discountCode, Number(plan.price));
  sheet('Payments').appendRow(safeRow([
    new Date(), req.customerId, req.planId, req.discountCode || '', d.final,
    req.orderId, 'UTR:' + req.utr, 'PENDING_VERIFICATION',
  ]));
  if (req.discountCode && d.row) sheet('Discounts').getRange(d.row, d.usedCol).setValue(d.used + 1);
  markCustomerPaymentStatus(req.customerId, 'UPI_SUBMITTED');

  /* Billing & TPA module commented out
  if (sheet('Bills')) {
    sheet('Bills').appendRow(safeRow([
      req.orderId, fmtDate(new Date()), 'Plan: ' + plan.name, req.idNumber || req.customerId,
      d.final, 0, d.discount, d.final, 'Pending', 'UTR:' + req.utr,
    ]));
  }
  */
  logAudit('Payments', 'Submitted zero-fee UPI UTR ' + req.utr + ' for Rs ' + d.final, 'Patient');
  return { status: 'PENDING_VERIFICATION' };
}

function verifyUpiPayment(paymentId) {
  const sh = sheet('Payments');
  const v = sh.getDataRange().getValues();
  const h = v[0];
  for (let i = 1; i < v.length; i++) {
    if (String(v[i][h.indexOf('paymentId')]) === String(paymentId)) {
      sh.getRange(i + 1, h.indexOf('status') + 1).setValue('PAID');
      markCustomerPaymentStatus(v[i][h.indexOf('customerId')], 'PAID');
      logAudit('Payments', 'Verified UPI payment ' + paymentId, 'Billing Staff');
      return { status: 'PAID' };
    }
  }
  throw new Error('Payment record not found');
}

/* ---------- 2) PhonePe Business Payment Gateway ---------- */
function phonePeBaseUrl() {
  return (P('PHONEPE_ENV') || 'SANDBOX').toUpperCase() === 'PROD'
    ? 'https://api.phonepe.com/apis/hermes'
    : 'https://api-preprod.phonepe.com/apis/pg-sandbox';
}

function sha256Hex(str) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, str)
    .map(b => ('0' + (b & 0xff).toString(16)).slice(-2)).join('');
}

function createPhonePeOrder(req) {
  const merchantId = P('PHONEPE_MERCHANT_ID');
  const saltKey = P('PHONEPE_SALT_KEY');
  const saltIndex = P('PHONEPE_SALT_INDEX') || '1';
  if (!merchantId || merchantId === 'PASTE_HERE' || !saltKey || saltKey === 'PASTE_HERE') {
    throw new Error('PhonePe PG credentials not configured in Script Properties.');
  }
  const plan = planById(req.planId);
  const d = findDiscount(req.code, Number(plan.price));
  const merchantTxnId = 'LH' + Date.now() + Math.floor(Math.random() * 1000);

  const payloadObj = {
    merchantId: merchantId,
    merchantTransactionId: merchantTxnId,
    merchantUserId: String(req.customerId).slice(0, 36),
    amount: Math.round(d.final * 100),
    redirectUrl: req.redirectUrl || 'https://lifelinehospitalakola.in',
    redirectMode: 'REDIRECT',
    paymentInstrument: { type: 'PAY_PAGE' },
  };

  const base64Payload = Utilities.base64Encode(JSON.stringify(payloadObj));
  const xVerify = sha256Hex(base64Payload + '/pg/v1/pay' + saltKey) + '###' + saltIndex;

  const res = UrlFetchApp.fetch(phonePeBaseUrl() + '/pg/v1/pay', {
    method: 'post',
    contentType: 'application/json',
    muteHttpExceptions: true,
    headers: { 'X-VERIFY': xVerify },
    payload: JSON.stringify({ request: base64Payload }),
  });
  const j = JSON.parse(res.getContentText());
  if (!j.success) throw new Error(j.message || 'PhonePe order creation failed');
  const url = j.data && j.data.instrumentResponse && j.data.instrumentResponse.redirectInfo && j.data.instrumentResponse.redirectInfo.url;
  logAudit('Payments', 'Initiated PhonePe PG order ' + merchantTxnId + ' for Rs ' + d.final, 'Patient');
  return { merchantTransactionId: merchantTxnId, paymentUrl: url, amount: d.final };
}

function checkPhonePeStatus(req) {
  const merchantId = P('PHONEPE_MERCHANT_ID');
  const saltKey = P('PHONEPE_SALT_KEY');
  const saltIndex = P('PHONEPE_SALT_INDEX') || '1';
  const path = '/pg/v1/status/' + merchantId + '/' + req.merchantTransactionId;
  const xVerify = sha256Hex(path + saltKey) + '###' + saltIndex;

  const res = UrlFetchApp.fetch(phonePeBaseUrl() + path, {
    method: 'get',
    muteHttpExceptions: true,
    headers: { 'Content-Type': 'application/json', 'X-VERIFY': xVerify, 'X-MERCHANT-ID': merchantId },
  });
  const j = JSON.parse(res.getContentText());
  if (j.success && j.code === 'PAYMENT_SUCCESS') {
    const plan = planById(req.planId);
    const d = findDiscount(req.discountCode, Number(plan.price));
    sheet('Payments').appendRow(safeRow([
      new Date(), req.customerId, req.planId, req.discountCode || '', d.final,
      req.merchantTransactionId, (j.data && j.data.transactionId) || 'PHONEPE', 'PAID',
    ]));
    if (req.discountCode && d.row) sheet('Discounts').getRange(d.row, d.usedCol).setValue(d.used + 1);
    markCustomerPaymentStatus(req.customerId, 'PAID');
    logAudit('Payments', 'Confirmed PhonePe PG payment ' + req.merchantTransactionId, 'PhonePe');
    return { status: 'PAID' };
  }
  return { status: j.code || 'PENDING' };
}

/* ---------- 3) Optional Razorpay Fallback ---------- */
function createOrder(req) {
  const plan = planById(req.planId);
  const d = findDiscount(req.code, Number(plan.price));
  const res = UrlFetchApp.fetch('https://api.razorpay.com/v1/orders', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { Authorization: 'Basic ' + Utilities.base64Encode(P('RAZORPAY_KEY_ID') + ':' + P('RAZORPAY_SECRET')) },
    payload: JSON.stringify({
      amount: d.final * 100, currency: 'INR', receipt: String(req.customerId).slice(0, 40),
      notes: { customerId: req.customerId, planId: req.planId, code: req.code || '' },
    }),
  });
  const j = JSON.parse(res.getContentText());
  if (res.getResponseCode() !== 200) throw new Error((j.error && j.error.description) || 'Order failed');
  return { orderId: j.id, amountPaise: j.amount };
}

function confirmPayment(req) {
  const sig = Utilities.computeHmacSha256Signature(req.orderId + '|' + req.paymentId, P('RAZORPAY_SECRET'));
  const hex = sig.map(b => ('0' + (b & 0xff).toString(16)).slice(-2)).join('');
  if (hex !== req.signature) throw new Error('Payment signature mismatch');

  const plan = planById(req.planId);
  const d = findDiscount(req.discountCode, Number(plan.price));
  sheet('Payments').appendRow(safeRow([
    new Date(), req.customerId, req.planId, req.discountCode || '', d.final, req.orderId, req.paymentId, 'PAID',
  ]));
  if (req.discountCode && d.row) sheet('Discounts').getRange(d.row, d.usedCol).setValue(d.used + 1);
  markCustomerPaymentStatus(req.customerId, 'PAID');
  logAudit('Payments', 'Confirmed Razorpay payment ' + req.paymentId, 'Razorpay');
  return { status: 'PAID' };
}

// Billing & TPA module commented out
// /* ---------- Admin Billing & TPA Pre-Auth ---------- */
// function saveBill(b) {
//   const sh = sheet('Bills');
//   if (!sh) throw new Error('Bills tab missing. Run setupSheet() once in Apps Script.');
//   sh.appendRow(safeRow([
//     b.billId, b.date || fmtDate(new Date()), b.patient, b.idNumber || '',
//     Number(b.consultFee || 0), Number(b.wardFee || 0), Number(b.discount || 0),
//     Number(b.total || 0), b.status || 'Pending', b.paymentRef || '',
//   ]));
//   logAudit('Billing', 'Created invoice ' + b.billId + ' for ' + b.patient + ' (Rs ' + b.total + ')', 'Billing');
//   return { billId: b.billId };
// }

// function markBillPaid(billId, paymentRef) {
//   const sh = sheet('Bills');
//   const v = sh.getDataRange().getValues();
//   const h = v[0];
//   for (let i = 1; i < v.length; i++) {
//     if (String(v[i][h.indexOf('billId')]) === String(billId)) {
//       sh.getRange(i + 1, h.indexOf('status') + 1).setValue('Paid');
//       if (paymentRef) sh.getRange(i + 1, h.indexOf('paymentRef') + 1).setValue(safeCell(paymentRef));
//       logAudit('Billing', 'Marked invoice ' + billId + ' as Paid', 'Billing');
//       return { status: 'Paid' };
//     }
//   }
//   throw new Error('Invoice not found');
// }

// function savePreAuth(c) {
//   const sh = sheet('PreAuths');
//   if (!sh) throw new Error('PreAuths tab missing. Run setupSheet() once in Apps Script.');
//   sh.appendRow(safeRow([
//     c.claimId, c.date || fmtDate(new Date()), c.patient, c.idNumber || '',
//     c.insurer, Number(c.estimatedAmount || 0), Number(c.approvedAmount || 0), c.status || 'Submitted',
//   ]));
//   logAudit('TPA Pre-Auth', 'Submitted claim ' + c.claimId + ' (' + c.insurer + ') for ' + c.patient, 'Billing');
//   return { claimId: c.claimId };
// }

// function updatePreAuthStatus(claimId, status, approvedAmount) {
//   const sh = sheet('PreAuths');
//   const v = sh.getDataRange().getValues();
//   const h = v[0];
//   for (let i = 1; i < v.length; i++) {
//     if (String(v[i][h.indexOf('claimId')]) === String(claimId)) {
//       sh.getRange(i + 1, h.indexOf('status') + 1).setValue(safeCell(status));
//       if (approvedAmount !== undefined) sh.getRange(i + 1, h.indexOf('approvedAmount') + 1).setValue(Number(approvedAmount));
//       logAudit('TPA Pre-Auth', 'Updated claim ' + claimId + ' to ' + status, 'Billing');
//       return { status: status };
//     }
//   }
//   throw new Error('Pre-Auth claim not found');
// }

/* ---------- Customers & e-ID (Private Drive Photos) ---------- */
function ageCode(age) { return age < 21 ? 'S' : (age <= 60 ? 'A' : 'E'); }

function makeIdNumber(c, existing) {
  const now = new Date();
  const ym = Utilities.formatDate(now, 'Asia/Kolkata', 'yyyyMM');
  for (let t = 0; t < 50; t++) {
    const rnd = ('0000' + Math.floor(Math.random() * 100000)).slice(-5);
    const id = c.patientType + c.cardType + ageCode(c.age) + ym + rnd;
    if (existing.indexOf(id) === -1) return id;
  }
  throw new Error('Could not generate a unique ID, please retry');
}

function sha256(s) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s + P('AADHAAR_SALT'))
    .map(b => ('0' + (b & 0xff).toString(16)).slice(-2)).join('');
}

function registerCustomer(c) {
  if (!/^[2-9]\d{11}$/.test(c.aadhaar || '')) throw new Error('Valid 12-digit Aadhaar is compulsory');
  if (c.pan && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(c.pan)) throw new Error('Invalid PAN');
  if (!['N', 'O'].includes(c.patientType) || !['I', 'M'].includes(c.cardType)) throw new Error('Invalid card options');

  const sh = sheet('Customers');
  const v = sh.getDataRange().getValues();
  const h = v[0];
  const hash = sha256(c.aadhaar);
  const ids = v.slice(1).map(r => r[h.indexOf('idNumber')]);
  const dupe = v.slice(1).filter(r => r[h.indexOf('aadhaarHash')] === hash && r[h.indexOf('cardType')] === c.cardType)[0];
  if (dupe) return { customerId: dupe[h.indexOf('customerId')], idNumber: dupe[h.indexOf('idNumber')] };

  // Store photo privately in Drive (NO public sharing link)
  let photoRef = '';
  if (c.photoBase64) {
    const blob = Utilities.newBlob(Utilities.base64Decode(c.photoBase64), c.photoMime || 'image/jpeg', 'photo_' + Date.now() + '.jpg');
    const f = DriveApp.getFolderById(P('DRIVE_FOLDER_ID')).createFile(blob);
    // Keep file strictly private to the hospital Google account
    photoRef = 'drive:' + f.getId();
  }

  const customerId = Utilities.getUuid();
  const idNumber = makeIdNumber(c, ids);
  const full = P('STORE_FULL_AADHAAR') === 'true';
  sh.appendRow(safeRow([
    customerId, idNumber, new Date(), c.name, c.phone, c.email || '', c.address || '', c.dob, c.age,
    ageCode(c.age), c.patientType, c.cardType,
    'XXXXXXXX' + c.aadhaar.slice(-4), hash, full ? c.aadhaar : '',
    c.pan || '', photoRef, c.planId || '', 'PENDING',
  ]));
  logAudit('Registration', 'Registered ' + c.name + ' (e-ID: ' + idNumber + ')', 'Patient');
  return { customerId: customerId, idNumber: idNumber };
}

function getIdCard(idNumber) {
  const v = sheet('Customers').getDataRange().getValues();
  const h = v[0];
  const r = v.slice(1).filter(x => x[h.indexOf('idNumber')] === idNumber)[0];
  if (!r) throw new Error('ID not found');
  const g = k => r[h.indexOf(k)];

  // Resolve private Drive photo into a data URI on the server (no public link needed)
  let photoUrl = '';
  const stored = String(g('photoUrl') || '');
  if (stored.indexOf('drive:') === 0) {
    try {
      const file = DriveApp.getFileById(stored.slice(6));
      const blob = file.getBlob();
      photoUrl = 'data:' + blob.getContentType() + ';base64,' + Utilities.base64Encode(blob.getBytes());
    } catch (e) {
      photoUrl = '';
    }
  } else if (stored.indexOf('https://') === 0) {
    photoUrl = stored;
  }

  return {
    idNumber: g('idNumber'), name: g('name'), dob: fmtDate(g('dob')),
    ageCode: g('ageCode'), patientType: g('patientType'), cardType: g('cardType'),
    aadhaarLast4: String(g('aadhaarMasked')).slice(-4), photoUrl: photoUrl,
  };
}

function fmtDate(v) {
  if (v instanceof Date) return Utilities.formatDate(v, 'Asia/Kolkata', 'yyyy-MM-dd');
  return String(v).slice(0, 10);
}

/* ---------- One-time / Upgrade setup ---------- */
function setupSheet() {
  const ss = SpreadsheetApp.getActive();
  if (!ss) throw new Error('Open your Google Sheet, then Extensions > Apps Script, and run this from there.');
  const props = PropertiesService.getScriptProperties();
  const cur = props.getProperties();
  const add = { SHEET_ID: ss.getId() };
  if (!cur.TOKEN) add.TOKEN = Utilities.getUuid().replace(/-/g, '');
  if (!cur.ADMIN_TOKEN) add.ADMIN_TOKEN = 'ADM-' + Utilities.getUuid().replace(/-/g, '').slice(0, 20);
  if (!cur.AADHAAR_SALT) add.AADHAAR_SALT = Utilities.getUuid() + Utilities.getUuid();
  if (!cur.STORE_FULL_AADHAAR) add.STORE_FULL_AADHAAR = 'false';
  if (!cur.DRIVE_FOLDER_ID) add.DRIVE_FOLDER_ID = DriveApp.createFolder('Lifeline Customer Photos (Private)').getId();
  if (!cur.PHONEPE_ENV) add.PHONEPE_ENV = 'SANDBOX';
  if (!cur.PHONEPE_SALT_INDEX) add.PHONEPE_SALT_INDEX = '1';
  ['PHONEPE_MERCHANT_ID', 'PHONEPE_SALT_KEY', 'RAZORPAY_KEY_ID', 'RAZORPAY_SECRET', 'PLACES_API_KEY', 'PLACE_ID'].forEach(function (k) {
    if (!cur[k]) add[k] = 'PASTE_HERE';
  });
  props.setProperties(add);

  const TEXT_COLS = { Customers: ['idNumber', 'phone', 'dob', 'aadhaarFull', 'pan'] };
  const TABS = {
    Facilities: { h: ['name', 'description'], sample: [
      ['Emergency & Trauma (24x7)', 'Round-the-clock emergency care and ambulance service'],
      ['ICU / Critical Care Unit', 'Fully equipped ICU with monitoring and ventilator support'],
      ['In-patient Department (IPD)', 'Comfortable wards and private rooms'],
      ['Pharmacy & Pathology', 'In-house pharmacy and diagnostic laboratory'],
    ] },
    Plans: { h: ['id', 'name', 'price', 'cover', 'benefits'], sample: [
      [1, 'Basic Care', 999, 100000, 'IPD cover, free health check-up'],
      [2, 'Family Care', 2499, 300000, 'Cover for the family, cashless treatment'],
    ] },
    Gallery: { h: ['url'], sample: [] },
    Discounts: { h: ['code', 'type', 'value', 'minAmount', 'expiry', 'active', 'maxUses', 'used'], sample: [
      ['WELCOME10', 'PERCENT', 10, 500, '2027-12-31', 'TRUE', 100, 0],
    ] },
    Customers: { h: ['customerId', 'idNumber', 'createdAt', 'name', 'phone', 'email', 'address', 'dob', 'age', 'ageCode',
      'patientType', 'cardType', 'aadhaarMasked', 'aadhaarHash', 'aadhaarFull', 'pan', 'photoUrl', 'planId', 'paymentStatus'], sample: [] },
    Payments: { h: ['timestamp', 'customerId', 'planId', 'discountCode', 'amount', 'orderId', 'paymentId', 'status'], sample: [] },
    Bills: { h: ['billId', 'date', 'patient', 'idNumber', 'consultFee', 'wardFee', 'discount', 'total', 'status', 'paymentRef'], sample: [] },
    PreAuths: { h: ['claimId', 'date', 'patient', 'idNumber', 'insurer', 'estimatedAmount', 'approvedAmount', 'status'], sample: [] },
    AuditLog: { h: ['timestamp', 'actor', 'module', 'action'], sample: [] },
  };

  Object.keys(TABS).forEach(function (name) {
    const t = TABS[name];
    const sh = ss.getSheetByName(name) || ss.insertSheet(name);
    if (sh.getLastRow() === 0) {
      sh.getRange(1, 1, 1, t.h.length).setValues([t.h]).setFontWeight('bold').setBackground('#141C50').setFontColor('#ffffff');
      sh.setFrozenRows(1);
      (TEXT_COLS[name] || []).forEach(function (col) {
        sh.getRange(2, t.h.indexOf(col) + 1, sh.getMaxRows() - 1, 1).setNumberFormat('@');
      });
      if (t.sample.length) sh.getRange(2, 1, t.sample.length, t.h.length).setValues(t.sample);
    }
  });

  Logger.log(
    'Security upgrade complete! Existing data preserved.' +
    '\nPUBLIC TOKEN (src/config.js): ' + props.getProperty('TOKEN') +
    '\nSTAFF ADMIN_TOKEN (enter in Billing & TPA screen — DO NOT put in config.js): ' + props.getProperty('ADMIN_TOKEN')
  );
}
