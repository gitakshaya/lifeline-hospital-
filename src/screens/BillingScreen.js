import React, { useState } from 'react';
import { View, Text, Modal, Platform, ActivityIndicator } from 'react-native';
import { Card, Button, Field, Segment, Badge, KpiTile, Banner } from '../components';
import { FadeInView, StaggerCard } from '../animations';
import { PageScroll, ResponsiveRow } from '../responsive';
import { useTheme, BRAND } from '../theme';
import { HOSPITAL } from '../config';
import { notify } from '../notify';
import {
  getBills, saveBill, markBillPaid,
  getPreAuths, savePreAuth, updatePreAuthStatus,
  getAuditLogs,
} from '../api';

const SECTIONS = [
  { value: 'bills', label: 'Invoices' },
  { value: 'preauth', label: 'TPA Pre-Auth' },
  { value: 'audit', label: 'Audit Log' },
];

export default function BillingScreen() {
  const { colors } = useTheme();
  const [adminInput, setAdminInput] = useState('');
  const [adminToken, setAdminToken] = useState('');
  const [authErr, setAuthErr] = useState('');

  const [tab, setTab] = useState('bills');
  const [loading, setLoading] = useState(false);

  const [bills, setBills] = useState([]);
  const [billForm, setBillForm] = useState({ patient: '', idNumber: '', consultFee: '', wardFee: '', discount: '0' });
  const [receiptBill, setReceiptBill] = useState(null);

  const [preAuths, setPreAuths] = useState([]);
  const [paForm, setPaForm] = useState({ patient: '', idNumber: '', insurer: '', estimatedAmount: '' });

  const [audits, setAudits] = useState([]);

  async function loadAll(tok = adminToken) {
    if (!tok) return;
    setLoading(true);
    setAuthErr('');
    try {
      const [b, p, a] = await Promise.all([getBills(tok), getPreAuths(tok), getAuditLogs(tok)]);
      setBills(b || []);
      setPreAuths(p || []);
      setAudits(a || []);
      setAdminToken(tok);
    } catch (e) {
      setAdminToken('');
      setAuthErr(e.message || 'Invalid staff admin token');
    } finally {
      setLoading(false);
    }
  }

  function handleUnlock() {
    const t = adminInput.trim();
    if (!t) return setAuthErr('Enter your staff ADMIN_TOKEN from Apps Script.');
    loadAll(t);
  }

  function handleLock() {
    setAdminToken('');
    setAdminInput('');
    setBills([]);
    setPreAuths([]);
    setAudits([]);
  }

  if (!adminToken) {
    return (
      <PageScroll maxWidth={480}>
        <FadeInView>
          <Card accentColor={BRAND.red}>
            <Text style={{ fontWeight: '900', fontSize: 20, color: colors.text, marginBottom: 6 }}>
              Staff Billing & TPA Desk
            </Text>
            <Text style={{ color: colors.muted, fontSize: 14, marginBottom: 14, lineHeight: 20 }}>
              Protected by your hospital ADMIN_TOKEN. Enter the token from Apps Script to access invoices, TPA pre-authorizations, and audit logs.
            </Text>
            <Field
              label="Staff Admin Token *"
              secureTextEntry
              autoCapitalize="none"
              placeholder="ADM-..."
              value={adminInput}
              onChangeText={setAdminInput}
              error={authErr}
            />
            <Button title="Unlock Staff Desk" variant="red" onPress={handleUnlock} loading={loading} />
          </Card>
        </FadeInView>
      </PageScroll>
    );
  }

  const totalAmt = bills.reduce((s, b) => s + Number(b.total || (Number(b.consultFee || 0) + Number(b.wardFee || 0) - Number(b.discount || 0))), 0);
  const paidAmt = bills
    .filter((b) => String(b.status).toUpperCase() === 'PAID')
    .reduce((s, b) => s + Number(b.total || (Number(b.consultFee || 0) + Number(b.wardFee || 0) - Number(b.discount || 0))), 0);
  const pendingAmt = Math.max(0, totalAmt - paidAmt);

  async function handleCreateBill() {
    if (!billForm.patient.trim()) return notify('Missing field', 'Enter patient name');
    const consultFee = Number(billForm.consultFee || 0);
    const wardFee = Number(billForm.wardFee || 0);
    const discount = Number(billForm.discount || 0);
    const total = Math.max(0, consultFee + wardFee - discount);
    const record = {
      billId: 'INV-' + Date.now().toString().slice(-6),
      date: new Date().toISOString().slice(0, 10),
      patient: billForm.patient.trim(),
      idNumber: billForm.idNumber.trim().toUpperCase(),
      consultFee,
      wardFee,
      discount,
      total,
      status: 'Pending',
    };
    try {
      await saveBill(record, adminToken);
      setBillForm({ patient: '', idNumber: '', consultFee: '', wardFee: '', discount: '0' });
      await loadAll(adminToken);
    } catch (e) {
      notify('Error', e.message);
    }
  }

  async function handleMarkPaid(b) {
    try {
      await markBillPaid(b.billId, 'UPI/CASH', adminToken);
      await loadAll(adminToken);
    } catch (e) {
      notify('Error', e.message);
    }
  }

  async function handleCreatePreAuth() {
    if (!paForm.patient.trim() || !paForm.insurer.trim()) {
      return notify('Missing fields', 'Enter patient name and TPA / Insurer name');
    }
    const claim = {
      claimId: 'TPA-' + Date.now().toString().slice(-6),
      date: new Date().toISOString().slice(0, 10),
      patient: paForm.patient.trim(),
      idNumber: paForm.idNumber.trim().toUpperCase(),
      insurer: paForm.insurer.trim(),
      estimatedAmount: Number(paForm.estimatedAmount || 0),
      approvedAmount: 0,
      status: 'Submitted',
    };
    try {
      await savePreAuth(claim, adminToken);
      setPaForm({ patient: '', idNumber: '', insurer: '', estimatedAmount: '' });
      await loadAll(adminToken);
    } catch (e) {
      notify('Error', e.message);
    }
  }

  async function handlePreAuthApprove(c) {
    try {
      await updatePreAuthStatus(c.claimId, 'Approved', c.estimatedAmount, adminToken);
      await loadAll(adminToken);
    } catch (e) {
      notify('Error', e.message);
    }
  }

  return (
    <PageScroll maxWidth={1120}>
      <FadeInView>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <Segment options={SECTIONS} value={tab} onChange={setTab} />
          <Button title="Lock Desk" color="#475569" onPress={handleLock} style={{ paddingVertical: 9, paddingHorizontal: 16 }} />
        </View>
      </FadeInView>

      {loading && <ActivityIndicator style={{ marginVertical: 20 }} color={colors.primary} />}

      {tab === 'bills' && (
        <View>
          <FadeInView delay={60}>
            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 14 }}>
              <KpiTile label="Total Billed" value={`₹${totalAmt.toLocaleString('en-IN')}`} />
              <KpiTile label="Collected" value={`₹${paidAmt.toLocaleString('en-IN')}`} color={colors.success} />
              <KpiTile label="Pending" value={`₹${pendingAmt.toLocaleString('en-IN')}`} color={colors.warning} />
            </View>
          </FadeInView>

          <ResponsiveRow breakpoint={860} gap={16}>
            <View style={{ flex: 1 }}>
              <FadeInView delay={100}>
                <Card>
                  <Text style={{ fontWeight: '800', fontSize: 16, color: colors.text, marginBottom: 10 }}>Create Patient Invoice</Text>
                  <Field label="Patient Name *" value={billForm.patient} onChangeText={(v) => setBillForm({ ...billForm, patient: v })} />
                  <Field label="Lifeline e-ID (optional)" autoCapitalize="characters" value={billForm.idNumber} onChangeText={(v) => setBillForm({ ...billForm, idNumber: v })} />
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <View style={{ flex: 1 }}>
                      <Field label="Consult Fee (₹)" keyboardType="numeric" value={billForm.consultFee} onChangeText={(v) => setBillForm({ ...billForm, consultFee: v })} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Field label="Ward / IPD (₹)" keyboardType="numeric" value={billForm.wardFee} onChangeText={(v) => setBillForm({ ...billForm, wardFee: v })} />
                    </View>
                  </View>
                  <Field label="Discount (₹)" keyboardType="numeric" value={billForm.discount} onChangeText={(v) => setBillForm({ ...billForm, discount: v })} />
                  <Button title="Generate Invoice" variant="red" onPress={handleCreateBill} />
                </Card>
              </FadeInView>
            </View>

            <View style={{ flex: 1.35 }}>
              {bills.length === 0 ? (
                <Card><Text style={{ color: colors.muted }}>No invoices yet. Create one on the left.</Text></Card>
              ) : (
                bills.map((b, i) => {
                  const isPaid = String(b.status).toUpperCase() === 'PAID';
                  const amt = Number(b.total || (Number(b.consultFee || 0) + Number(b.wardFee || 0) - Number(b.discount || 0)));
                  return (
                    <StaggerCard key={b.billId || i} index={i}>
                      <Card>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Text style={{ fontWeight: '800', fontSize: 15, color: colors.text }}>{b.patient}</Text>
                          <Badge label={isPaid ? 'Paid' : 'Pending'} tone={isPaid ? 'success' : 'warning'} />
                        </View>
                        <Text style={{ color: colors.muted, fontSize: 12, marginTop: 2 }}>
                          {b.billId} · {b.date} {b.idNumber ? `· e-ID: ${b.idNumber}` : ''}
                        </Text>
                        <Text style={{ fontWeight: '800', fontSize: 18, color: colors.primary, marginVertical: 6 }}>
                          ₹{amt.toLocaleString('en-IN')}
                        </Text>
                        <View style={{ flexDirection: 'row', gap: 8 }}>
                          {!isPaid && (
                            <View style={{ flex: 1 }}>
                              <Button title="Mark Paid" color={colors.success} onPress={() => handleMarkPaid(b)} />
                            </View>
                          )}
                          <View style={{ flex: 1 }}>
                            <Button title="Receipt" color={colors.primary} onPress={() => setReceiptBill(b)} />
                          </View>
                        </View>
                      </Card>
                    </StaggerCard>
                  );
                })
              )}
            </View>
          </ResponsiveRow>
        </View>
      )}

      {tab === 'preauth' && (
        <ResponsiveRow breakpoint={860} gap={16}>
          <View style={{ flex: 1 }}>
            <FadeInView>
              <Card>
                <Text style={{ fontWeight: '800', fontSize: 16, color: colors.text, marginBottom: 10 }}>
                  IRDAI / PM-JAY / Mediclaim Pre-Auth
                </Text>
                <Field label="Patient Name *" value={paForm.patient} onChangeText={(v) => setPaForm({ ...paForm, patient: v })} />
                <Field label="Lifeline e-ID" autoCapitalize="characters" value={paForm.idNumber} onChangeText={(v) => setPaForm({ ...paForm, idNumber: v })} />
                <Field label="TPA / Insurer *" placeholder="e.g. Star Health / MediAssist / PM-JAY" value={paForm.insurer} onChangeText={(v) => setPaForm({ ...paForm, insurer: v })} />
                <Field label="Estimated Amount (₹)" keyboardType="numeric" value={paForm.estimatedAmount} onChangeText={(v) => setPaForm({ ...paForm, estimatedAmount: v })} />
                <Button title="Submit Pre-Auth Request" onPress={handleCreatePreAuth} />
              </Card>
            </FadeInView>
          </View>

          <View style={{ flex: 1.35 }}>
            {preAuths.length === 0 ? (
              <Card><Text style={{ color: colors.muted }}>No TPA Pre-Auth requests yet.</Text></Card>
            ) : (
              preAuths.map((c, i) => {
                const tone = c.status === 'Approved' ? 'success' : c.status === 'Rejected' ? 'danger' : 'warning';
                return (
                  <StaggerCard key={c.claimId || i} index={i}>
                    <Card>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Text style={{ fontWeight: '800', color: colors.text }}>{c.patient}</Text>
                        <Badge label={c.status} tone={tone} />
                      </View>
                      <Text style={{ color: colors.muted, fontSize: 13, marginTop: 3 }}>
                        {c.insurer} · {c.claimId} {c.idNumber ? `· ${c.idNumber}` : ''}
                      </Text>
                      <Text style={{ color: colors.text, fontWeight: '700', marginTop: 6 }}>
                        Est: ₹{Number(c.estimatedAmount || 0).toLocaleString('en-IN')} · Approved: ₹{Number(c.approvedAmount || 0).toLocaleString('en-IN')}
                      </Text>
                      {c.status !== 'Approved' && (
                        <Button title="Mark Approved" color={colors.success} style={{ marginTop: 8 }} onPress={() => handlePreAuthApprove(c)} />
                      )}
                    </Card>
                  </StaggerCard>
                );
              })
            )}
          </View>
        </ResponsiveRow>
      )}

      {tab === 'audit' && (
        <View>
          {audits.length === 0 ? (
            <Card><Text style={{ color: colors.muted }}>No audit trail events recorded yet.</Text></Card>
          ) : (
            audits.map((a, i) => (
              <StaggerCard key={i} index={i}>
                <Card>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Badge label={a.module || 'System'} tone="info" />
                    <Text style={{ color: colors.muted, fontSize: 11 }}>{String(a.timestamp || '').slice(0, 19)}</Text>
                  </View>
                  <Text style={{ color: colors.text, fontWeight: '600', marginTop: 6 }}>{a.action}</Text>
                  {!!a.actor && <Text style={{ color: colors.muted, fontSize: 12, marginTop: 2 }}>By: {a.actor}</Text>}
                </Card>
              </StaggerCard>
            ))
          )}
        </View>
      )}

      {/* Centered Printable Receipt Modal */}
      <Modal visible={!!receiptBill} transparent animationType="fade" onRequestClose={() => setReceiptBill(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'center', alignItems: 'center', padding: 16 }}>
          {receiptBill && (
            <Card style={{ padding: 22, width: '100%', maxWidth: 500 }}>
              <Banner height={54} style={{ marginBottom: 12 }} />
              <Text style={{ fontWeight: '800', fontSize: 18, color: colors.text, textAlign: 'center' }}>PAYMENT RECEIPT</Text>
              <Text style={{ color: colors.muted, textAlign: 'center', fontSize: 12, marginBottom: 14 }}>
                {HOSPITAL.name} · {HOSPITAL.tagline}
              </Text>
              <Text style={{ color: colors.text, marginBottom: 4 }}>Invoice: <Text style={{ fontWeight: '700' }}>{receiptBill.billId}</Text></Text>
              <Text style={{ color: colors.text, marginBottom: 4 }}>Patient: <Text style={{ fontWeight: '700' }}>{receiptBill.patient}</Text></Text>
              {!!receiptBill.idNumber && <Text style={{ color: colors.text, marginBottom: 4 }}>e-ID: {receiptBill.idNumber}</Text>}
              <Text style={{ color: colors.text, marginBottom: 4 }}>Date: {receiptBill.date}</Text>
              <View style={{ borderTopWidth: 1, borderTopColor: colors.border, marginVertical: 10, paddingTop: 10 }}>
                <Text style={{ color: colors.muted }}>Consultation Fee: ₹{receiptBill.consultFee || 0}</Text>
                <Text style={{ color: colors.muted }}>Ward / IPD Fee: ₹{receiptBill.wardFee || 0}</Text>
                <Text style={{ color: colors.muted }}>Discount: -₹{receiptBill.discount || 0}</Text>
                <Text style={{ color: colors.primary, fontWeight: '800', fontSize: 19, marginTop: 6 }}>
                  Net Total: ₹{receiptBill.total} ({receiptBill.status})
                </Text>
              </View>
              {Platform.OS === 'web' && (
                <Button title="Print Receipt" color={BRAND.teal} onPress={() => window.print()} />
              )}
              <Button title="Close" color="#475569" onPress={() => setReceiptBill(null)} />
            </Card>
          )}
        </View>
      </Modal>
    </PageScroll>
  );
}
