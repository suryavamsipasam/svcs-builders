import { StyleSheet } from 'react-native';
import { theme } from '../../../theme/theme';

export const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: theme.colors.accentSoft,
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderRadius: theme.radius.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D4EADD',
    position: 'relative',
    overflow: 'hidden',
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0,
    shadowRadius: 5,
    elevation: 2,
    minWidth: 0,
    flexShrink: 1,
  },
  cardActive: {
    backgroundColor: '#FFFFFF',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1.5,
  },
  countCircle: {
    width: 'auto',
    height: 'auto',
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
    alignSelf: 'center',
    backgroundColor: 'transparent',
  },
  countText: {
    fontSize: 20,
    fontWeight: '700',
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    color: theme.colors.textPrimary,
    textAlign: 'center',
    maxWidth: '100%',
  },
  labelActive: {
    color: theme.colors.primary,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 9,
    color: theme.colors.textMuted,
    textAlign: 'center',
    marginTop: 2,
    maxWidth: '100%',
  },
  linkText: {
    fontSize: 9,
    fontWeight: '700',
    marginTop: 5,
    textAlign: 'center',
  },
  activeIndicator: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
  },
});

export default styles;
