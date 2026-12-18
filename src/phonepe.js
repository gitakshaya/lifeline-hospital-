import { Linking, Platform } from 'react-native';

/**
 * Builds a standard NPCI UPI intent link (works with PhonePe, GPay, Paytm, BHIM at ₹0 fee).
 */
export function buildUpiUri({ vpa, payeeName, amount, note, txnRef }) {
  const params = new URLSearchParams({
    pa: vpa,
    pn: payeeName,
    am: Number(amount).toFixed(2),
    cu: 'INR',
    tn: note || 'Lifeline Hospital Payment',
    tr: txnRef || `LH${Date.now()}`,
  });
  return `upi://pay?${params.toString()}`;
}

/**
 * Builds a PhonePe-specific deep link on Android/iOS, falling back to generic UPI URI.
 */
export function buildPhonePeUri(opts) {
  const upi = buildUpiUri(opts);
  if (Platform.OS === 'android') {
    return upi.replace('upi://pay', 'phonepe://pay');
  }
  return upi;
}

/**
 * Dynamic scannable QR image URL for web/desktop payers (scan with PhonePe / GPay / Paytm).
 */
export function getUpiQrImageUrl(upiUri, size = 240) {
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&margin=10&data=${encodeURIComponent(upiUri)}`;
}

/**
 * Launches PhonePe app (or any installed UPI app on mobile).
 */
export async function openUpiApp(opts) {
  const phonePeUri = buildPhonePeUri(opts);
  const genericUri = buildUpiUri(opts);
  if (Platform.OS === 'web') {
    window.open(genericUri, '_blank');
    return true;
  }
  try {
    const canPhonePe = await Linking.canOpenURL(phonePeUri);
    if (canPhonePe) {
      await Linking.openURL(phonePeUri);
      return true;
    }
    const canUpi = await Linking.canOpenURL(genericUri);
    if (canUpi) {
      await Linking.openURL(genericUri);
      return true;
    }
    throw new Error('No UPI app (PhonePe / GPay / Paytm) detected on this device. Please scan the QR code instead.');
  } catch (e) {
    throw e;
  }
}

/**
 * Opens PhonePe Business Payment Gateway hosted checkout URL.
 */
export async function openPhonePeCheckout(paymentUrl) {
  if (!paymentUrl) throw new Error('PhonePe checkout URL not returned by server');
  if (Platform.OS === 'web') {
    window.open(paymentUrl, '_blank', 'noopener,noreferrer');
    return true;
  }
  await Linking.openURL(paymentUrl);
  return true;
}
