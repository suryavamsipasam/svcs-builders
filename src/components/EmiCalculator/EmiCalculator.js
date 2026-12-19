import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { theme } from '../../theme/theme';
import { useLanguage } from '../../i18n/LanguageContext';
import { openWhatsApp } from '../../services/contactService';

const TENURES = [10, 15, 20, 25, 30];

const toNumber = (v) => {
  const n = parseFloat(String(v).replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) ? n : 0;
};

export const formatINR = (amount) => {
  if (!Number.isFinite(amount) || amount <= 0) return '—';
  try {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(
      Math.round(amount)
    );
  } catch (e) {
    return `₹${Math.round(amount)}`;
  }
};

/** Standard reducing-balance EMI. */
export const calculateEmi = (principal, annualRatePercent, years) => {
  const n = Math.round(years * 12);
  if (principal <= 0 || n <= 0) return 0;
  const r = annualRatePercent / 12 / 100;
  if (r === 0) return principal / n;
  const f = Math.pow(1 + r, n);
  return (principal * r * f) / (f - 1);
};

export const EmiCalculator = ({ project }) => {
  const { t } = useLanguage();
  const pricing = project.pricing || {};
  const plans = project.floorPlans || [];

  const [planIdx, setPlanIdx] = useState(0);
  const [rate, setRate] = useState(pricing.pricePerSqft ? String(pricing.pricePerSqft) : '');
  const [downPct, setDownPct] = useState(String(pricing.defaultDownPaymentPercent ?? 20));
  const [interest, setInterest] = useState(String(pricing.defaultInterestRate ?? 8.5));
  const [tenure, setTenure] = useState(pricing.defaultTenureYears ?? 20);

  const plan = plans[planIdx];
  const sqft = plan?.sqft || 0;
  const flatCost = sqft * toNumber(rate);
  const dp = Math.min(Math.max(toNumber(downPct), 0), 100);
  const loan = flatCost * (1 - dp / 100);
  const emi = calculateEmi(loan, toNumber(interest), tenure);
  const totalInterest = emi > 0 ? emi * tenure * 12 - loan : 0;

  const askRate = () =>
    openWhatsApp(
      `Hello SVCS, please share the current price per sq. ft for *${project.title}*${plan ? ` (${plan.bhk})` : ''}.`
    );

  return (
    <View>
      <Text style={styles.heading}>{t('emi.heading')}</Text>
      <Text style={styles.sub}>{t('emi.sub')}</Text>

      <Text style={styles.label}>{t('emi.unit')}</Text>
      <View style={styles.chipRow}>
        {plans.map((p, i) => (
          <TouchableOpacity
            key={p.id}
            style={[styles.chip, i === planIdx && styles.chipActive]}
            onPress={() => setPlanIdx(i)}
          >
            <Text style={[styles.chipText, i === planIdx && styles.chipTextActive]}>{p.bhk}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>{t('emi.rate')}</Text>
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={rate}
        onChangeText={setRate}
        placeholder={t('emi.ratePlaceholder')}
        placeholderTextColor="#8E9A93"
      />
      {!pricing.pricePerSqft ? (
        <TouchableOpacity onPress={askRate}>
          <Text style={styles.hint}>
            {t('emi.rateHint')} <Text style={styles.hintLink}>{t('emi.askRate')}</Text>
          </Text>
        </TouchableOpacity>
      ) : null}

      <View style={styles.twoCol}>
        <View style={styles.col}>
          <Text style={styles.label}>{t('emi.downPayment')}</Text>
          <TextInput style={styles.input} keyboardType="numeric" value={downPct} onChangeText={setDownPct} />
        </View>
        <View style={styles.col}>
          <Text style={styles.label}>{t('emi.interest')}</Text>
          <TextInput style={styles.input} keyboardType="numeric" value={interest} onChangeText={setInterest} />
        </View>
      </View>

      <Text style={styles.label}>{t('emi.tenure')}</Text>
      <View style={styles.chipRow}>
        {TENURES.map((y) => (
          <TouchableOpacity key={y} style={[styles.chip, y === tenure && styles.chipActive]} onPress={() => setTenure(y)}>
            <Text style={[styles.chipText, y === tenure && styles.chipTextActive]}>{y}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.resultCard}>
        <View style={styles.resultRow}>
          <Text style={styles.resultLabel}>{t('emi.flatCost')}</Text>
          <Text style={styles.resultValue}>{formatINR(flatCost)}</Text>
        </View>
        <View style={styles.resultRow}>
          <Text style={styles.resultLabel}>{t('emi.loanAmount')}</Text>
          <Text style={styles.resultValue}>{formatINR(loan)}</Text>
        </View>
        <View style={styles.resultRow}>
          <Text style={styles.resultLabel}>{t('emi.totalInterest')}</Text>
          <Text style={styles.resultValue}>{formatINR(totalInterest)}</Text>
        </View>
        <View style={[styles.resultRow, styles.emiRow]}>
          <Text style={styles.emiLabel}>{t('emi.monthly')}</Text>
          <Text style={styles.emiValue}>{formatINR(emi)}</Text>
        </View>
      </View>

      <Text style={styles.disclaimer}>{t('emi.disclaimer')}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  heading: { fontSize: 17, fontWeight: '700', color: theme.colors.textPrimary, marginBottom: 6, letterSpacing: -0.3 },
  sub: { fontSize: 13, color: theme.colors.textSecondary, lineHeight: 19, marginBottom: 8 },
  label: { fontSize: 12, fontWeight: '700', color: theme.colors.textSecondary, marginTop: 12, marginBottom: 6 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap' },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    marginRight: 6,
    marginBottom: 6,
  },
  chipActive: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
  chipText: { fontSize: 12, fontWeight: '700', color: theme.colors.textPrimary },
  chipTextActive: { color: '#FFFFFF' },
  input: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: theme.colors.textPrimary,
  },
  hint: { fontSize: 12, color: theme.colors.textMuted, marginTop: 6, lineHeight: 18 },
  hintLink: { color: theme.colors.whatsappDark, fontWeight: '700' },
  twoCol: { flexDirection: 'row', marginHorizontal: -5 },
  col: { flex: 1, marginHorizontal: 5 },
  resultCard: {
    marginTop: 16,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.backgroundLight,
    borderWidth: 1,
    borderColor: theme.colors.borderGold,
    padding: 14,
  },
  resultRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 },
  resultLabel: { fontSize: 13, color: theme.colors.textSecondary },
  resultValue: { fontSize: 14, fontWeight: '700', color: theme.colors.textPrimary },
  emiRow: { borderTopWidth: 1, borderTopColor: theme.colors.border, marginTop: 6, paddingTop: 10 },
  emiLabel: { fontSize: 15, fontWeight: '800', color: theme.colors.primary },
  emiValue: { fontSize: 18, fontWeight: '800', color: theme.colors.primary },
  disclaimer: { fontSize: 11, color: theme.colors.textMuted, marginTop: 10, lineHeight: 16 },
});

export default EmiCalculator;
