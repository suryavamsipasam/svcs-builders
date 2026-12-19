import { StyleSheet, Platform } from 'react-native';
import { theme } from '../../theme/theme';

export const styles = StyleSheet.create({
  navContainer: {
    backgroundColor: 'transparent',
    borderTopWidth: 0,
    paddingBottom: Platform.OS === 'ios' ? 18 : 12,
    paddingTop: 0,
    paddingHorizontal: 12,
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: theme.colors.glassLight,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.9)',
    paddingVertical: 6,
    paddingHorizontal: 6,
    shadowColor: theme.colors.primaryDark,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.14,
    shadowRadius: 24,
    elevation: 10,
    ...theme.glass,
  },
  tabButton: {
    flex: 1,
    minWidth: 0,
    flexShrink: 1,
    alignItems: 'center',
    paddingVertical: 7,
    borderRadius: 18,
  },
  tabButtonActive: {
    backgroundColor: theme.colors.primary,
  },
  tabIcon: {
    marginBottom: 2,
    opacity: 1,
    height: 24,
    justifyContent: 'center',
  },
  tabIconActive: {
    opacity: 1,
  },
  tabLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    color: theme.colors.textMuted,
    letterSpacing: 0,
    maxWidth: '100%',
  },
  tabLabelActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  activeGoldDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#FFFFFF',
    marginTop: 3,
  },
});

export default styles;
