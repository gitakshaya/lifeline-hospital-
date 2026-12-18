import { API_URL, API_TOKEN } from './config';

// Apps Script web apps accept simple POSTs; text/plain avoids CORS preflight issues.
async function call(action, payload = {}) {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action, token: API_TOKEN, ...payload }),
  });
  const json = await res.json();
  if (!json.ok) throw new Error(json.error || 'Request failed');
  return json.data;
}

// Core hospital & patient endpoints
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
export const verifyUpiPayment = (paymentId) => call('verifyUpiPayment', { paymentId });

// PhonePe Payment Gateway (Standard Checkout API)
export const createPhonePeOrder = (planId, code, customerId, redirectUrl) =>
  call('createPhonePeOrder', { planId, code, customerId, redirectUrl });
export const checkPhonePeStatus = (merchantTransactionId, customerId, planId, discountCode) =>
  call('checkPhonePeStatus', { merchantTransactionId, customerId, planId, discountCode });

// Razorpay (optional fallback)
export const createOrder = (planId, code, customerId) =>
  call('createOrder', { planId, code, customerId });
export const confirmPayment = (data) => call('confirmPayment', data);

// Billing, TPA Pre-Auth & Audit Trail (ported from Hospital Manager)
export const getBills = () => call('getBills');
export const saveBill = (bill) => call('saveBill', { bill });
export const markBillPaid = (billId, paymentRef) => call('markBillPaid', { billId, paymentRef });

export const getPreAuths = () => call('getPreAuths');
export const savePreAuth = (claim) => call('savePreAuth', { claim });
export const updatePreAuthStatus = (claimId, status, approvedAmount) =>
  call('updatePreAuthStatus', { claimId, status, approvedAmount });

export const getAuditLogs = () => call('getAuditLogs');
