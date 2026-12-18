import React, { useState } from 'react';
import { Text, View, Image, Platform } from 'react-native';
import { openCheckout } from '../razorpay';
import { buildUpiUri, getUpiQrImageUrl, openUpiApp, openPhonePeCheckout } from '../phonepe';
import { notify } from '../notify';
import { Button, Card, Field, Segment, Badge } from '../components';
import { FadeInView, ThanksPopupModal } from '../animations';
import { PageScroll, ResponsiveRow } from '../responsive';
import { HOSPITAL, DEFAULT_PAYMENT_METHOD } from '../config';
import { useTheme, BRAND } from '../theme';
import {
  validateDiscount,
  createUpiOrder,
  submitUpiPayment,
  createPhonePeOrder,
  checkPhonePeStatus,
  createOrder,
  confirmPayment,
} from '../api';

const GATEWAYS = [
  { value: 'upi_direct', label: 'PhonePe / UPI (₹0 Fee)' },
  { value: 'phonepe_pg', label: 'PhonePe PG' },
  { value: 'razorpay', label: 'Razorpay' },
];

export default function PaymentScreen({ navigation, route }) {
  const { colors, isDark } = useTheme();
  const { plan, customerId, idNumber } = route.params;

  const [method, setMethod] = useState(DEFAULT_PAYMENT_METHOD);
  const [code, setCode] = useState('');
  const [applied, setApplied] = useState(null);
  const [loading, setLoading] = useState(false);

  const [upiOrder, setUpiOrder] = useState(null);
  const [utr, setUtr] = useState('');
  const [pgTxnId, setPgTxnId] = useState('');
  const [showThanks, setShowThanks] = useState(false);

  const total = applied ? applied.final : plan.price;

  async function applyDiscount() {
    if (!code.trim()) return;
    try {
      const r = await validateDiscount(code.trim(), plan.price);
      setApplied({ code: code.trim().toUpperCase(), ...r });
      setUpiOrder(null);
    } catch (e) {
      setApplied(null);
      notify('Invalid code', e.message);
    }
  }

  async function startDirectUpi() {
    setLoading(true);
    try {
      const ord = await createUpiOrder(plan.id, applied?.code || '', customerId);
      const uri = buildUpiUri({
        vpa: HOSPITAL.upiId,
        payeeName: HOSPITAL.upiPayeeName,
        amount: ord.amount,
        note: `${plan.name} (${idNumber})`,
        txnRef: ord.orderId,
      });
      setUpiOrder({ ...ord, uri, qrUrl: getUpiQrImageUrl(uri, 220) });
      if (Platform.OS !== 'web') {
        try {
          await openUpiApp({
            vpa: HOSPITAL.upiId,
            payeeName: HOSPITAL.upiPayeeName,
            amount: ord.amount,
            note: `${plan.name} (${idNumber})`,
            txnRef: ord.orderId,
          });
        } catch (_) {}
      }
    } catch (e) {
      notify('Could not initiate UPI', e.message);
    } finally {
      setLoading(false);
    }
  }

  async function confirmDirectUpi() {
    const cleanUtr = utr.trim();
    if (cleanUtr.length < 8) {
      notify('UTR Required', 'Enter the 12-digit UPI / PhonePe UTR reference number from your payment receipt.');
      return;
    }
    setLoading(true);
    try {
      await submitUpiPayment({
        customerId,
        planId: plan.id,
        discountCode: applied?.code || '',
        orderId: upiOrder.orderId,
        utr: cleanUtr,
        amount: upiOrder.amount,
        idNumber,
      });
      setShowThanks(true);
    } catch (e) {
      notify('Verification failed', e.message);
    } finally {
      setLoading(false);
    }
  }

  async function startPhonePePg() {
    setLoading(true);
    try {
      const redirectUrl = Platform.OS === 'web' ? window.location.href : 'https://lifelinehospital.local/paid';
      const ord = await createPhonePeOrder(plan.id, applied?.code || '', customerId, redirectUrl);
      setPgTxnId(ord.merchantTransactionId);
      await openPhonePeCheckout(ord.paymentUrl);
    } catch (e) {
      notify('PhonePe PG Error', e.message);
    } finally {
      setLoading(false);
    }
  }

  async function verifyPhonePePg() {
    setLoading(true);
    try {
      const res = await checkPhonePeStatus(pgTxnId, customerId, plan.id, applied?.code || '');
      if (res.status === 'PAID') {
        setShowThanks(true);
      } else {
        notify('Payment Pending', `Current status: ${res.status}. Please finish paying in PhonePe and tap verify again.`);
      }
    } catch (e) {
      notify('Could not verify status', e.message);
    } finally {
      setLoading(false);
    }
  }

  async function payRazorpay() {
    setLoading(true);
    try {
      const order = await createOrder(plan.id, applied?.code || '', customerId);
      const result = await openCheckout({
        key: HOSPITAL.razorpayKeyId,
        amount: order.amountPaise,
        currency: 'INR',
        order_id: order.orderId,
        name: HOSPITAL.name,
        description: plan.name,
        theme: { color: BRAND.navy },
      });
      await confirmPayment({
        customerId,
        planId: plan.id,
        discountCode: applied?.code || '',
        orderId: result.razorpay_order_id,
        paymentId: result.razorpay_payment_id,
        signature: result.razorpay_signature,
      });
      setShowThanks(true);
    } catch (e) {
      notify('Payment not completed', e?.description || e?.message || 'Please try again');
    } finally {
      setLoading(false);
    }
  }

  return (
    <PageScroll maxWidth={960} keyboardShouldPersistTaps="handled">
      <ResponsiveRow breakpoint={820} gap={16}>
        {/* Left: Order summary + discount */}
        <View style={{ flex: 1 }}>
          <FadeInView>
            <Card>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <Text style={{ fontWeight: '800', fontSize: 18, color: colors.text }}>{plan.name}</Text>
                <Badge label={`e-ID: ${idNumber}`} tone="info" />
              </View>
              <Text style={{ color: colors.muted, marginTop: 6 }}>Plan Price: ₹{plan.price}</Text>
              {applied && (
                <Text style={{ color: isDark ? '#4ADE80' : '#15803D', fontWeight: '600' }}>
                  Discount ({applied.code}): -₹{applied.discount}
                </Text>
              )}
              <Text style={{ fontWeight: '800', fontSize: 22, marginTop: 8, color: colors.text }}>
                Payable Total: ₹{total}
              </Text>
            </Card>
          </FadeInView>

          <FadeInView delay={80}>
            <Card>
              <Field label="Discount / Promo Code" autoCapitalize="characters" placeholder="e.g. WELCOME10" value={code} onChangeText={setCode} />
              <Button title="Apply Discount Code" color="#475569" onPress={applyDiscount} />
            </Card>
          </FadeInView>
        </View>

        {/* Right: Payment gateway */}
        <View style={{ flex: 1.25 }}>
          <FadeInView delay={120}>
            <Card>
              <Segment label="Select Payment Gateway" options={GATEWAYS} value={method} onChange={setMethod} />

              {method === 'upi_direct' && (
                <View>
                  <Text style={{ color: colors.muted, fontSize: 13, marginBottom: 10 }}>
                    Pay directly to <Text style={{ fontWeight: '700', color: colors.text }}>{HOSPITAL.upiId}</Text> via PhonePe, GPay, or Paytm with ₹0 transaction fee.
                  </Text>
                  {!upiOrder ? (
                    <Button title={`Pay ₹${total} via PhonePe / UPI`} color={colors.phonepe} onPress={startDirectUpi} loading={loading} />
                  ) : (
                    <View style={{ alignItems: 'center', marginTop: 6 }}>
                      <Image
                        source={{ uri: upiOrder.qrUrl }}
                        style={{ width: 210, height: 210, borderRadius: 12, backgroundColor: '#fff', borderWidth: 1, borderColor: colors.border }}
                      />
                      <Text style={{ color: colors.muted, fontSize: 12, marginTop: 8, marginBottom: 12 }}>
                        Scan with PhonePe / GPay / Paytm · Ref: {upiOrder.orderId}
                      </Text>
                      <View style={{ width: '100%' }}>
                        <Button
                          title="Open PhonePe / UPI App"
                          color={colors.phonepe}
                          onPress={() => openUpiApp({
                            vpa: HOSPITAL.upiId,
                            payeeName: HOSPITAL.upiPayeeName,
                            amount: upiOrder.amount,
                            note: `${plan.name} (${idNumber})`,
                            txnRef: upiOrder.orderId,
                          }).catch((e) => notify('Open UPI', e.message))}
                        />
                        <Field
                          label="Enter 12-Digit UTR / UPI Ref No. *"
                          placeholder="e.g. 432198765432"
                          value={utr}
                          onChangeText={setUtr}
                        />
                        <Button title="Confirm Payment & Unlock e-ID" color={colors.success} onPress={confirmDirectUpi} loading={loading} />
                      </View>
                    </View>
                  )}
                </View>
              )}

              {method === 'phonepe_pg' && (
                <View>
                  <Text style={{ color: colors.muted, fontSize: 13, marginBottom: 10 }}>
                    Uses PhonePe Business Payment Gateway (0% promotional fee, zero setup/AMC). Requires PhonePe Merchant ID & Salt Key in Apps Script Properties.
                  </Text>
                  {!pgTxnId ? (
                    <Button title={`Checkout ₹${total} with PhonePe PG`} color={colors.phonepe} onPress={startPhonePePg} loading={loading} />
                  ) : (
                    <View>
                      <Text style={{ color: colors.text, fontWeight: '600', marginBottom: 8 }}>
                        Transaction ID: {pgTxnId}
                      </Text>
                      <Button title="Verify PhonePe Payment Status" color={colors.success} onPress={verifyPhonePePg} loading={loading} />
                    </View>
                  )}
                </View>
              )}

              {method === 'razorpay' && (
                <Button title={`Pay ₹${total} via Razorpay`} onPress={payRazorpay} loading={loading} />
              )}
            </Card>
          </FadeInView>
        </View>
      </ResponsiveRow>
      <ThanksPopupModal
        visible={showThanks}
        title="Congratulations! 🎉"
        message={`Your payment for ${plan.name} is recorded. Unlocking your Lifeline e-ID Card (${idNumber}).`}
        onClose={() => {
          setShowThanks(false);
          navigation.replace('IdCard', { idNumber });
        }}
      />
    </PageScroll>
  );
}
