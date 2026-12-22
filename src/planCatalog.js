import { BRAND } from './theme';

export const PLAN_CATALOG = [
  {
    id: 'vibecheck',
    name: 'VibeCheck Health Pass',
    eyebrow: 'VIBE CHECK · SMART SAVINGS',
    tagline: 'Invest smart. Stay checked!',
    subtitle: 'Unlimited OPD consultations for a full year for ₹1,200, plus family discounts on medicines, tests and admission.',
    price: 1200,
    perVisitFee: 600,
    cover: 100000,
    eligibility: 'Any individual aged 25 or under (studying, working, or non-working).',
    heroBg: BRAND.blush,
    accent: BRAND.red,
    badge: 'Most Popular · ≤ 25 yrs',
    benefits: 'Unlimited free OPD consultations & free day care for 12 months + family rewards up to 70% off.',
    included: [
      {
        icon: '🩺',
        tile: BRAND.butter,
        title: 'Unlimited OPD consultations',
        desc: 'No consultation fee each time you come in. Closed on Sundays and public holidays.',
        tag: 'Free · ₹600 → ₹0',
      },
      {
        icon: '🛏️',
        tile: BRAND.sage,
        title: 'Free day care',
        desc: 'A day-care stay at Lifeline Hospital, at no charge.',
        tag: 'Free · ₹800 → ₹0',
      },
      {
        icon: '💳',
        tile: BRAND.mist,
        title: 'Your VibeCheck Health Pass',
        desc: 'Personalised digital & printable health pass with your name and photo. No joining charge on top.',
        tag: '₹1,200 / year',
      },
    ],
    rewardsTitle: 'Extra rewards for you and your whole family',
    rewards: [
      { icon: '💉', tile: BRAND.peach, title: 'Injectable medicines', desc: 'Often the costliest part of a treatment. Discount depends on the medicine.', badge: '30–70% off', example: 'A ₹1,000 bill becomes ₹300–₹700' },
      { icon: '❤️', tile: BRAND.blush, title: 'ECG and sugar test', desc: 'Yearly sugar & heart check-ups with no more excuses.', badge: '40% off', example: 'A ₹1,000 bill becomes ₹600' },
      { icon: '🚨', tile: BRAND.lilac, title: 'Emergency consultation (10 pm to 9 am)', desc: 'For the 2 a.m. surprises. Our 24×7 emergency care never closes.', badge: '25% off', example: 'A ₹1,000 bill becomes ₹750' },
      { icon: '🧪', tile: BRAND.mist, title: 'Routine pathology tests', desc: 'Blood tests for anyone at home who has been feeling tired for weeks.', badge: '20% off', example: 'A ₹1,000 bill becomes ₹800' },
      { icon: '💊', tile: BRAND.sage, title: 'Tablets, syrups and ointments', desc: 'From your cough syrup to monthly strips of tablets.', badge: '15% off', example: 'A ₹1,000 bill becomes ₹850' },
      { icon: '🩻', tile: BRAND.butter, title: 'X-ray, sonography and CT scan', desc: 'Quick in-house imaging for injuries and diagnostics.', badge: '10% off', example: 'A ₹1,000 bill becomes ₹900' },
      { icon: '🏥', tile: BRAND.peach, title: 'Hospital admission (IPD) bill', desc: 'If anyone in the family is admitted. Relatives are included too.', badge: '10% off', example: 'A ₹10,000 bill becomes ₹9,000' },
    ],
    faqs: [
      { q: 'Are consultations really unlimited?', a: 'Yes. Come in for routine check-ups or whenever you feel unwell as many times as you need during your 12 months. OPD is closed on Sundays and public holidays. Emergency consultations (10 pm–9 am) get 25% off.' },
      { q: 'How many visits before I save money?', a: 'The pass costs ₹1,200 — the same as two consultations at ₹600. Every visit after that is money you keep. With a referral or discount code, it costs even less.' },
      { q: 'Who can join?', a: 'Any individual aged 25 or younger, whether studying, working, or non-working.' },
      { q: 'What do I bring when I visit?', a: 'Your VibeCheck Health Pass (digital e-ID card) and an authorised government ID card.' },
    ],
  },
  {
    id: '1',
    name: 'Basic Care',
    eyebrow: 'ESSENTIAL ANNUAL CARE',
    tagline: 'Reliable care for everyday health.',
    subtitle: 'Affordable annual health pass for adults (21–60 yrs) covering OPD consultations, preventive check-ups, and diagnostic savings.',
    price: 999,
    perVisitFee: 600,
    cover: 100000,
    eligibility: 'Individuals aged 21 to 60 years.',
    heroBg: BRAND.mist,
    accent: BRAND.ink,
    badge: 'Best Value · Individual',
    benefits: 'Annual preventive check-up, OPD savings, and cashless IPD cover assistance.',
    included: [
      { icon: '🩺', tile: BRAND.mist, title: '6 Free Specialist OPD Visits', desc: 'Consult our Consultant Physician or Intensivist without paying the ₹600 OPD fee.', tag: 'Free · Save ₹3,600' },
      { icon: '🧪', tile: BRAND.sage, title: '1 Annual Preventive Check-up', desc: 'Includes CBC, Blood Sugar, Lipid Profile, and BP screening once a year.', tag: 'Included' },
      { icon: '💳', tile: BRAND.butter, title: 'Lifeline Digital e-ID Card', desc: 'Instant digital health card with priority OPD registration.', tag: '₹999 / year' },
    ],
    rewardsTitle: 'Member discounts on hospital services',
    rewards: [
      { icon: '🧪', tile: BRAND.mist, title: 'Pathology & Lab Tests', desc: 'Routine blood & urine diagnostics at Lifeline Lab.', badge: '20% off', example: 'A ₹1,000 bill becomes ₹800' },
      { icon: '💊', tile: BRAND.sage, title: 'In-house Pharmacy', desc: 'Discounts on prescribed tablets, syrups, and ointments.', badge: '15% off', example: 'A ₹1,000 bill becomes ₹850' },
      { icon: '🩻', tile: BRAND.butter, title: 'X-Ray & Diagnostics', desc: 'In-house X-ray and ECG services.', badge: '15% off', example: 'A ₹1,000 bill becomes ₹850' },
      { icon: '🏥', tile: BRAND.peach, title: 'IPD Admission Support', desc: 'Discount on room & nursing charges plus Mediclaim desk help.', badge: '10% off', example: 'A ₹10,000 bill becomes ₹9,000' },
    ],
    faqs: [
      { q: 'Who should choose Basic Care?', a: 'Working professionals and individuals who want annual preventive screening and lower OPD & lab bills.' },
      { q: 'Does it include Mediclaim assistance?', a: 'Yes, our TPA desk helps with cashless pre-authorization if hospital admission is needed.' },
    ],
  },
  {
    id: '2',
    name: 'Family Care',
    eyebrow: 'COMPLETE FAMILY PROTECTION',
    tagline: 'One pass for the whole household.',
    subtitle: 'Covers up to 4 family members for unlimited OPD consultations, free day care, and priority cashless IPD support.',
    price: 2499,
    perVisitFee: 600,
    cover: 300000,
    eligibility: 'Up to 4 family members (Self, Spouse, Children or Parents).',
    heroBg: BRAND.sage,
    accent: BRAND.green,
    badge: 'Family of 4 · All Ages',
    benefits: 'Unlimited OPD for 4 members, cashless treatment desk, and up to 50% off diagnostics.',
    included: [
      { icon: '👨‍👩‍👧‍👦', tile: BRAND.sage, title: 'Unlimited OPD for 4 Members', desc: 'All 4 registered family members get zero-fee specialist OPD consultations all year.', tag: 'Free · 4 Members' },
      { icon: '🛏️', tile: BRAND.butter, title: 'Free Day Care Visits', desc: 'Day-care observation and IV hydration stays at Lifeline Hospital.', tag: 'Free · ₹800 → ₹0' },
      { icon: '🛡️', tile: BRAND.mist, title: 'Priority Cashless TPA Desk', desc: 'Dedicated IRDAI / Mediclaim pre-authorization and discharge support.', tag: 'Priority' },
    ],
    rewardsTitle: 'Family-wide savings at Lifeline Hospital',
    rewards: [
      { icon: '💉', tile: BRAND.peach, title: 'Injectable Medicines', desc: 'Major savings on high-cost injectables during treatment.', badge: '30–60% off', example: 'A ₹1,000 bill becomes ₹400–₹700' },
      { icon: '❤️', tile: BRAND.blush, title: 'ECG & Diabetes Screening', desc: 'Regular cardiac and blood sugar checks for parents and adults.', badge: '40% off', example: 'A ₹1,000 bill becomes ₹600' },
      { icon: '🚨', tile: BRAND.lilac, title: 'Night Emergency (10 pm–9 am)', desc: '24×7 emergency doctor consultation discount.', badge: '25% off', example: 'A ₹1,000 bill becomes ₹750' },
      { icon: '🏥', tile: BRAND.mist, title: 'IPD & Room Charges', desc: 'Discount on Special, Twin-Sharing, or Sharing room bills.', badge: '15% off', example: 'A ₹10,000 bill becomes ₹8,500' },
    ],
    faqs: [
      { q: 'Can I add my parents to Family Care?', a: 'Yes! Any 4 members of your immediate family can be covered under one Family Care pass.' },
      { q: 'Do all members get an e-ID?', a: 'Yes, each registered member receives a Lifeline e-ID number linked to the family plan.' },
    ],
  },
  {
    id: 'senior-care',
    name: 'Senior Care 60+',
    eyebrow: 'ELDER WELLNESS · 60+ YEARS',
    tagline: 'Gentle, continuous care for seniors.',
    subtitle: 'Designed for senior citizens (60+) managing diabetes, blood pressure, thyroid, or cardiac health with priority OPD.',
    price: 1999,
    perVisitFee: 600,
    cover: 200000,
    eligibility: 'Senior citizens aged 60 years and above.',
    heroBg: BRAND.lilac,
    accent: BRAND.ink,
    badge: '60+ Elders · Priority',
    benefits: 'Unlimited senior OPD, quarterly sugar/BP checks, 40% off ECG, and priority ICU/IPD support.',
    included: [
      { icon: '🩺', tile: BRAND.lilac, title: 'Unlimited Senior OPD Visits', desc: 'Priority zero-wait consultations with Dr. Neha S. Agrawal (MD Medicine, AIIMS).', tag: 'Free · Priority' },
      { icon: '❤️', tile: BRAND.blush, title: 'Quarterly BP, Sugar & ECG', desc: '4 routine sugar & BP monitoring visits plus discounted ECG.', tag: '40% off ECG' },
      { icon: '🚑', tile: BRAND.butter, title: '24×7 Critical Care & ICU Backup', desc: 'Direct access to Consultant Intensivist Dr. Sumit K. Agrawal.', tag: '24×7 Ready' },
    ],
    rewardsTitle: 'Senior citizen hospital privileges',
    rewards: [
      { icon: '💉', tile: BRAND.peach, title: 'Injectable Medicines', desc: 'Significant relief on chronic & critical care injectables.', badge: '30–70% off', example: 'A ₹1,000 bill becomes ₹300–₹700' },
      { icon: '🧪', tile: BRAND.mist, title: 'Pathology & Thyroid Panels', desc: 'Regular HbA1c, Thyroid, Kidney & Liver function tests.', badge: '25% off', example: 'A ₹1,000 bill becomes ₹750' },
      { icon: '💊', tile: BRAND.sage, title: 'Monthly Medicines', desc: 'Savings on recurring BP, diabetes, and cardiac prescriptions.', badge: '15% off', example: 'A ₹1,000 bill becomes ₹850' },
      { icon: '🏥', tile: BRAND.lilac, title: 'IPD Admission & ICU', desc: 'Senior discount on hospital admission bills.', badge: '15% off', example: 'A ₹10,000 bill becomes ₹8,500' },
    ],
    faqs: [
      { q: 'Is there any upper age limit?', a: 'No upper age limit — anyone aged 60 or above can enrol.' },
      { q: 'Can family members book on behalf of elders?', a: 'Yes, children or guardians can complete registration and payment from their phone.' },
    ],
  },
];

/**
 * Enriches any plan (from Google Sheets or local catalog) with full detail-page content.
 */
export function resolvePlanDetail(plan) {
  if (!plan) return PLAN_CATALOG[0];
  const byId = PLAN_CATALOG.find((p) => String(p.id).toLowerCase() === String(plan.id).toLowerCase());
  if (byId) return { ...byId, ...plan };

  const lower = String(plan.name || '').toLowerCase();
  const byName = PLAN_CATALOG.find(
    (p) =>
      (lower.includes('vibe') && p.id === 'vibecheck') ||
      (lower.includes('student') && p.id === 'vibecheck') ||
      (lower.includes('family') && p.id === '2') ||
      (lower.includes('senior') && p.id === 'senior-care') ||
      (lower.includes('basic') && p.id === '1')
  );
  if (byName) return { ...byName, ...plan };

  // Generic rich fallback for custom Sheet plans
  return {
    ...PLAN_CATALOG[1],
    ...plan,
    eyebrow: 'LIFELINE HEALTH PLAN',
    tagline: plan.name || 'Annual Health Pass',
    subtitle: plan.benefits || 'Comprehensive annual OPD and hospital care benefits at Lifeline Hospital, Akola.',
  };
}
