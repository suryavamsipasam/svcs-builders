import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useLanguage } from '../../i18n/LanguageContext';
import { Icon } from '../Icon/Icon';
import { theme } from '../../theme/theme';
import styles from './BottomNavBar.styles';

export const BottomNavBar = ({ currentTab, onSelectTab }) => {
  const { t } = useLanguage();
  const tabs = [
    { key: 'home', label: t('nav.home'), icon: 'home' },
    { key: 'projects', label: t('nav.projects'), icon: 'apartment' },
    { key: 'services', label: t('nav.services'), icon: 'handshake' },
    { key: 'customer', label: t('nav.customer'), icon: 'contact' },
  ];

  return (
    <View style={styles.navContainer}>
      <View style={styles.navBar}>
        {tabs.map((tab) => {
          const isActive = currentTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tabButton, isActive && styles.tabButtonActive]}
              onPress={() => onSelectTab(tab.key)}
              activeOpacity={0.8}
            >
              <View style={[styles.tabIcon, isActive && styles.tabIconActive]}>
                <Icon name={tab.icon} size={22} color={isActive ? '#FFFFFF' : theme.colors.textMuted} />
              </View>
              <Text
                style={[styles.tabLabel, isActive && styles.tabLabelActive]}
                numberOfLines={1}
              >
                {tab.label}
              </Text>
              {isActive && <View style={styles.activeGoldDot} />}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

export default BottomNavBar;
