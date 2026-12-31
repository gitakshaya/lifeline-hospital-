import { API_URL, API_TOKEN } from './config';

// Apps Script web apps accept simple POSTs; text/plain avoids CORS preflight issues.
async function call(action, payload = {}, adminToken = '') {
  const body = adminToken
    ? { action, adminToken, ...payload }
    : { action, token: API_TOKEN, ...payload };

  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(body),
  });
  const json = await res.json();
  if (!json.ok) throw new Error(json.error || 'Request failed');
  return json.data;
}

// Public patient-facing endpoints
export const getFacilities = () => call('getFacilities');
export const getPlans = () => call('getPlans');
export const getGallery = () => call('getGallery');
export const getReviews = () => call('getReviews');
export const validateDiscount = (code, amount) => call('validateDiscount', { code, amount });
export const registerCustomer = (customer) => call('registerCustomer', { customer });
export const getIdCard = (idNumber) => call('getIdCard', { idNumber });

// Zero-cost Direct UPI / PhonePe endpoints
export const createUpiOrder = (planId, code, customerId) =>
  call('createUpiOrder', { planId, code, customerId });
export const submitUpiPayment = (data) => call('submitUpiPayment', data);

// PhonePe Payment Gateway
export const createPhonePeOrder = (planId, code, customerId, redirectUrl) =>
  call('createPhonePeOrder', { planId, code, customerId, redirectUrl });
export const checkPhonePeStatus = (merchantTransactionId, customerId, planId, discountCode) =>
  call('checkPhonePeStatus', { merchantTransactionId, customerId, planId, discountCode });

// Razorpay (optional fallback)
export const createOrder = (planId, code, customerId) =>
  call('createOrder', { planId, code, customerId });
export const confirmPayment = (data) => call('confirmPayment', data);

// Staff Admin-only endpoints (require ADMIN_TOKEN entered at runtime, never hardcoded)
export const verifyUpiPayment = (paymentId, adminToken) => call('verifyUpiPayment', { paymentId }, adminToken);
/* Billing & TPA module commented out
export const getBills = (adminToken) => call('getBills', {}, adminToken);
export const saveBill = (bill, adminToken) => call('saveBill', { bill }, adminToken);
export const markBillPaid = (billId, paymentRef, adminToken) => call('markBillPaid', { billId, paymentRef }, adminToken);
export const getPreAuths = (adminToken) => call('getPreAuths', {}, adminToken);
export const savePreAuth = (claim, adminToken) => call('savePreAuth', { claim }, adminToken);
export const updatePreAuthStatus = (claimId, status, approvedAmount, adminToken) =>
  call('updatePreAuthStatus', { claimId, status, approvedAmount }, adminToken);
*/
export const getAuditLogs = (adminToken) => call('getAuditLogs', {}, adminToken);
