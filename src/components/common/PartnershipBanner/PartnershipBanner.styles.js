import { StyleSheet } from 'react-native';
import { theme } from '../../../theme/theme';

export const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.primary,
    padding: 20,
    borderRadius: theme.radius.xl,
    borderWidth: 0,
    marginBottom: 20,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 4,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: theme.typography.fontSerif,
    letterSpacing: -0.3,
  },
  description: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.88)',
    lineHeight: 19,
    marginVertical: 10,
  },
  boldGold: {
    color: theme.colors.accentBright,
    fontWeight: '800',
  },
  splitRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: theme.radius.md,
    padding: 14,
    alignItems: 'center',
    marginVertical: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  splitBox: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
  },
  splitNumber: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  splitLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 2,
    letterSpacing: 0.8,
  },
  splitDesc: {
    fontSize: 9,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
    marginTop: 2,
  },
  splitDivider: {
    width: 1,
    height: 46,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    marginHorizontal: 8,
  },
  ctaButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 13,
    borderRadius: 999,
    alignItems: 'center',
    marginTop: 4,
  },
  ctaText: {
    color: theme.colors.primaryDark,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0,
  },
});

export default styles;
