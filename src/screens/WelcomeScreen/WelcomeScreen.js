import React from 'react';
import {
  View,
  Text,
  Image,
  Pressable,
  StatusBar,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { SVCSLogo } from '../../components/SVCSLogo/SVCSLogo';
import { LanguageToggle, useLanguage } from '../../i18n/LanguageContext';
import { SVCS_COMPANY_INFO } from '../../data/projectsData';
import { useParallax } from '../../components/Parallax/useParallax';
import styles from './WelcomeScreen.styles';

// Depth of each layer: the photo moves opposite to the cards, cards tilt and float.
const PARALLAX_LAYERS = {
  bg: { move: -14, scale: 1.04 },
  logo: { move: 9, rotate: 9, float: 5 },
  mid: { move: 6 },
  sheet: { move: 4, rotate: 5, float: 4, phase: Math.PI },
  logoSheen: { sheen: true },
  sheetSheen: { sheen: true },
};

export const WelcomeScreen = ({ onExplore }) => {
  const { t } = useLanguage();
  const { containerRef, layer } = useParallax(PARALLAX_LAYERS);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" translucent />
      <View ref={containerRef} style={styles.parallaxRoot}>
        {/* Background photo layer (oversized so it can move without showing edges) */}
        <View ref={layer('bg')} style={styles.bgLayer} pointerEvents="none">
          <Image
            source={{ uri: '/images/royal-residency/02-exterior-elevation.jpg' }}
            style={styles.bgImage}
            resizeMode="cover"
          />
        </View>
        <View style={styles.gradientOverlay} pointerEvents="none" />

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {/* Top Company Branding Section */}
          <View style={styles.topHeader}>
            <LanguageToggle dark style={{ alignSelf: 'flex-end', marginBottom: 10 }} />
            <View ref={layer('logo')} style={styles.brandGlassCard}>
              <SVCSLogo size={48} isDark={true} variant="full" showTagline={true} />
              <View ref={layer('logoSheen')} style={styles.sheen} pointerEvents="none" />
            </View>
          </View>

          {/* Middle Feature Highlights */}
          <View ref={layer('mid')} style={styles.middleBadgeContainer}>
            <View style={styles.tagBadge}>
              <Text style={styles.tagBadgeText}>{t('welcome.badge')}</Text>
            </View>
            <Text style={styles.heroHeading}>{t('welcome.heading')}</Text>
            <Text style={styles.heroDescription}>{t('welcome.description')}</Text>
          </View>

          {/* Bottom Actions Card */}
          <View ref={layer('sheet')} style={styles.bottomSheet}>
            <View style={styles.tickerRow}>
              <View style={styles.tickerItem}>
                <Text style={styles.tickerNum}>{SVCS_COMPANY_INFO.experienceYears}</Text>
                <Text style={styles.tickerLabel}>{t('welcome.years')}</Text>
              </View>
              <View style={styles.tickerDivider} />
              <View style={styles.tickerItem}>
                <Text style={styles.tickerNum}>{SVCS_COMPANY_INFO.projectsCompleted}</Text>
                <Text style={styles.tickerLabel}>{t('welcome.delivered')}</Text>
              </View>
              <View style={styles.tickerDivider} />
              <View style={styles.tickerItem}>
                <Text style={styles.tickerNum}>40/60</Text>
                <Text style={styles.tickerLabel}>{t('welcome.landShare')}</Text>
              </View>
            </View>

            {/* 3D push button: sits on a solid edge and sinks into it when pressed */}
            <Pressable
              onPress={onExplore}
              accessibilityRole="button"
              style={({ pressed }) => [styles.exploreButton, pressed && styles.exploreButtonPressed]}
            >
              <Text style={styles.exploreButtonText}>{t('welcome.explore')}</Text>
              <View style={styles.arrowCircle}>
                <Text style={styles.arrowIcon}>→</Text>
              </View>
            </Pressable>

            <Text style={styles.licenseFooter}>
              SRI VENKATESWARA CONSTRUCTIONS • ADDANKI, AP
            </Text>
            <View ref={layer('sheetSheen')} style={[styles.sheen, styles.sheetSheenRadius]} pointerEvents="none" />
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

export default WelcomeScreen;
