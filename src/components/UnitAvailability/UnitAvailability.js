import React, { useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { theme } from '../../theme/theme';
import { useLanguage } from '../../i18n/LanguageContext';
import { openWhatsApp } from '../../services/contactService';
import { trackEvent } from '../../services/analytics';

const STATUS_COLORS = {
  available: { bg: '#E7F4EC', border: '#1B8755', text: '#11643E' },
  booked: { bg: '#FCF1DC', border: '#D97706', text: '#9A5305' },
  sold: { bg: '#ECEAE5', border: '#B5AFA3', text: '#7C766B' },
};

const normalizeStatus = (s) => (STATUS_COLORS[s] ? s : 'available');

export const UnitAvailability = ({ project }) => {
  const { t } = useLanguage();
  const [selected, setSelected] = useState(null);
  const inventory = project.unitInventory;

  const floors = useMemo(() => {
    if (!inventory) return [];
    const rows = [];
    for (let floor = inventory.floors; floor >= 1; floor -= 1) {
      const units = [];
      for (let pos = 1; pos <= inventory.unitsPerFloor; pos += 1) {
        const no = `${floor}${String(pos).padStart(2, '0')}`;
        const planId = inventory.unitPlanMap?.[pos];
        const plan = project.floorPlans?.find((p) => p.id === planId);
        units.push({ no, floor, pos, plan, status: normalizeStatus(inventory.statuses?.[no]) });
      }
      rows.push({ floor, units });
    }
    return rows;
  }, [inventory, project.floorPlans]);

  if (!inventory) return null;

  const allUnits = floors.flatMap((f) => f.units);
  const availableCount = allUnits.filter((u) => u.status === 'available').length;

  const handleSelect = (unit) => {
    setSelected(unit);
    trackEvent('unit_select', { project: project.id, flat: unit.no, status: unit.status });
  };

  const enquire = (unit) => {
    const planText = unit.plan ? ` (${unit.plan.bhk})` : '';
    const msg =
      unit.status === 'available'
        ? `Hello SVCS, I am interested in *Flat ${unit.no}*${planText}, Floor ${unit.floor} at *${project.title}*. Please share the price and booking details.`
        : `Hello SVCS, Flat ${unit.no} at *${project.title}* is ${unit.status}. Please suggest a similar${planText} flat on another floor.`;
    trackEvent('unit_enquiry', { project: project.id, flat: unit.no });
    openWhatsApp(msg);
  };

  return (
    <View>
      <Text style={styles.heading}>{t('units.heading')}</Text>
      <Text style={styles.sub}>
        {t('units.sub', { floors: inventory.floors, perFloor: inventory.unitsPerFloor })}
      </Text>

      <View style={styles.summaryRow}>
        <Text style={styles.summaryText}>
          {t('units.summary', { available: availableCount, total: allUnits.length })}
        </Text>
        {inventory.lastUpdated ? (
          <Text style={styles.updatedText}>{t('units.updatedOn', { date: inventory.lastUpdated })}</Text>
        ) : null}
      </View>

      {/* Legend */}
      <View style={styles.legendRow}>
        {['available', 'booked', 'sold'].map((s) => (
          <View key={s} style={styles.legendItem}>
            <View
              style={[styles.legendSwatch, { backgroundColor: STATUS_COLORS[s].bg, borderColor: STATUS_COLORS[s].border }]}
            />
            <Text style={styles.legendText}>{t(`units.${s}`)}</Text>
          </View>
        ))}
      </View>

      {/* Floor grid, top floor first */}
      <View style={styles.grid}>
        {floors.map((row) => (
          <View key={row.floor} style={styles.floorRow}>
            <Text style={styles.floorLabel}>F{row.floor}</Text>
            {row.units.map((unit) => {
              const c = STATUS_COLORS[unit.status];
              const isSelected = selected?.no === unit.no;
              return (
                <TouchableOpacity
                  key={unit.no}
                  style={[
                    styles.cell,
                    { backgroundColor: c.bg, borderColor: c.border },
                    isSelected && styles.cellSelected,
                  ]}
                  onPress={() => handleSelect(unit)}
                  activeOpacity={0.8}
                  accessibilityRole="button"
                  accessibilityLabel={`${t('units.flat', { no: unit.no })}, ${t(`units.${unit.status}`)}`}
                >
                  <Text style={[styles.cellNo, { color: c.text }]}>{unit.no}</Text>
                  <Text style={[styles.cellType, { color: c.text }]}>
                    {unit.plan ? unit.plan.bhk.split(' ')[0] + 'B' : ''}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </View>

      {/* Selected flat details */}
      {selected ? (
        <View style={styles.detailCard}>
          <View style={styles.detailHeader}>
            <Text style={styles.detailTitle}>{t('units.flat', { no: selected.no })}</Text>
            <View
              style={[
                styles.statusPill,
                { backgroundColor: STATUS_COLORS[selected.status].bg, borderColor: STATUS_COLORS[selected.status].border },
              ]}
            >
              <Text style={[styles.statusPillText, { color: STATUS_COLORS[selected.status].text }]}>
                {t(`units.${selected.status}`)}
              </Text>
            </View>
          </View>
          <Text style={styles.detailLine}>{t('units.floor', { n: selected.floor })}</Text>
          {selected.plan ? (
            <>
              <Text style={styles.detailLine}>{selected.plan.bhk}</Text>
              <Text style={styles.detailLineMuted}>{selected.plan.name}</Text>
              <Text style={styles.detailLineMuted}>{selected.plan.facing}</Text>
            </>
          ) : null}

          {selected.status !== 'available' ? (
            <Text style={styles.detailNote}>
              {t('units.notAvailable', { status: t(`units.${selected.status}`).toLowerCase() })}
            </Text>
          ) : null}

          <TouchableOpacity style={styles.enquireBtn} onPress={() => enquire(selected)} activeOpacity={0.88}>
            <Text style={styles.enquireText}>
              {selected.status === 'available' ? t('units.enquire', { no: selected.no }) : t('units.askSimilar')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setSelected(null)} style={styles.closeBtn}>
            <Text style={styles.closeText}>{t('units.close')}</Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  heading: { fontSize: 17, fontWeight: '700', color: theme.colors.textPrimary, marginBottom: 6, letterSpacing: -0.3 },
  sub: { fontSize: 13, color: theme.colors.textSecondary, lineHeight: 19, marginBottom: 12 },
  summaryRow: { marginBottom: 10 },
  summaryText: { fontSize: 14, fontWeight: '700', color: theme.colors.success },
  updatedText: { fontSize: 11, color: theme.colors.textMuted, marginTop: 2 },
  legendRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center', marginRight: 14, marginBottom: 4 },
  legendSwatch: { width: 14, height: 14, borderRadius: 4, borderWidth: 1.5, marginRight: 5 },
  legendText: { fontSize: 12, color: theme.colors.textSecondary },
  grid: {
    backgroundColor: theme.colors.backgroundLight,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 8,
  },
  floorRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 3 },
  floorLabel: { width: 24, fontSize: 11, fontWeight: '800', color: theme.colors.textMuted },
  cell: {
    flex: 1,
    marginHorizontal: 2,
    minHeight: 40,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 3,
  },
  cellSelected: { borderWidth: 3, borderColor: theme.colors.primary },
  cellNo: { fontSize: 11, fontWeight: '800' },
  cellType: { fontSize: 9, fontWeight: '600', marginTop: 1 },
  detailCard: {
    marginTop: 14,
    padding: 14,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.borderGold,
    backgroundColor: theme.colors.surface,
  },
  detailHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  detailTitle: { fontSize: 16, fontWeight: '700', color: theme.colors.primary, letterSpacing: -0.3 },
  statusPill: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999, borderWidth: 1 },
  statusPillText: { fontSize: 11, fontWeight: '800' },
  detailLine: { fontSize: 13, color: theme.colors.textPrimary, fontWeight: '600', marginTop: 2 },
  detailLineMuted: { fontSize: 12, color: theme.colors.textSecondary, marginTop: 2 },
  detailNote: { fontSize: 12, color: theme.colors.warning, marginTop: 8 },
  enquireBtn: {
    marginTop: 12,
    backgroundColor: theme.colors.whatsappDark,
    borderRadius: theme.radius.sm,
    paddingVertical: 11,
    alignItems: 'center',
  },
  enquireText: { color: '#FFFFFF', fontWeight: '800', fontSize: 13 },
  closeBtn: { alignItems: 'center', paddingTop: 10 },
  closeText: { fontSize: 12, color: theme.colors.textMuted, fontWeight: '600' },
});

export default UnitAvailability;
