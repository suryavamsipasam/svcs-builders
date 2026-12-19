import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { theme } from '../../theme/theme';
import { SVCSLogo } from '../../components/SVCSLogo/SVCSLogo';
import { SectionHeader } from '../../components/common/SectionHeader/SectionHeader';
import { ProjectCard } from '../../components/common/ProjectCard/ProjectCard';
import { StatusFilterCard } from '../../components/common/StatusFilterCard/StatusFilterCard';
import { PartnershipBanner } from '../../components/common/PartnershipBanner/PartnershipBanner';
import { SVCS_COMPANY_INFO, PROJECTS_DATA } from '../../data/projectsData';
import { openWhatsApp, dialPhoneNumber } from '../../services/contactService';
import { LanguageToggle, useLanguage } from '../../i18n/LanguageContext';
import styles from './HomeScreen.styles';
import { Icon } from '../../components/Icon/Icon';

export const HomeScreen = ({
  onNavigateToProjects,
  onSelectProject,
  onNavigateToServices,
  onNavigateToContact,
}) => {
  const { t } = useLanguage();
  const ongoingProjects = PROJECTS_DATA.filter((p) => p.status === 'Ongoing');
  const completedProjects = PROJECTS_DATA.filter((p) => p.status === 'Completed');
  const futureProjects = PROJECTS_DATA.filter((p) => p.status === 'Future');
  const featuredProject = PROJECTS_DATA.find((p) => p.featured) || PROJECTS_DATA[0];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Top Header Bar */}
      <View style={styles.topHeader}>
        <SVCSLogo size={38} isDark={false} showTagline={false} />

        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.headerIconButton}
            onPress={dialPhoneNumber}
            activeOpacity={0.7}
          >
            <Text style={styles.headerActionIcon}><Icon name="phone" /></Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.headerIconButton, styles.whatsappHeaderBtn]}
            onPress={() =>
              openWhatsApp(
                'Hello SVCS, I would like to inquire about your ongoing projects.'
              )
            }
            activeOpacity={0.7}
          >
            <Text style={[styles.headerActionIcon, { color: theme.colors.whatsappDark }]}><Icon name="whatsapp" /></Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* City Location & Welcome Tag */}
      <View style={styles.greetingSection}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <View style={styles.locationPill}>
            <Text style={styles.locationIcon}><Icon name="place" /></Text>
            <Text style={styles.locationText}>{SVCS_COMPANY_INFO.cityLabel || 'Addanki • Nagulapadu Road'}</Text>
          </View>
          <LanguageToggle style={{ paddingVertical: 4 }} />
        </View>
        <Text style={styles.mainGreeting}>{t('home.greeting')}</Text>
        <Text style={styles.subGreeting}>{t('home.subGreeting')}</Text>
      </View>

      {/* Featured Ongoing Project Section using common ProjectCard */}
      <View style={styles.featuredSection}>
        <SectionHeader
          title={t('home.featured')}
          actionText={t('home.viewAllOngoing')}
          onActionPress={() => onNavigateToProjects('Ongoing')}
        />

        <ProjectCard
          project={featuredProject}
          variant="featured"
          ctaText={t('home.exploreFloorPlans')}
          onPress={() => onSelectProject(featuredProject, 'overview')}
          onPressCta={() => onSelectProject(featuredProject, 'floorPlans')}
        />
      </View>

      {/* 3 Quick Status Filter Shortcuts using common StatusFilterCard */}
      <View style={styles.quickShortcutsSection}>
        <SectionHeader title={t('home.browseByStatus')} />
        <View style={styles.statusCardsRow}>
          <StatusFilterCard
            label={t('status.Ongoing')}
            count={ongoingProjects.length}
            subtitle={ongoingProjects.length ? t('home.activeConstruction') : t('home.comingSoon')}
            color="#1B8755"
            linkText={t('home.viewProjects')}
            onPress={() => onNavigateToProjects('Ongoing')}
          />

          <StatusFilterCard
            label={t('status.Completed')}
            count={completedProjects.length}
            subtitle={completedProjects.length ? t('home.deliveredLandmarks') : t('home.comingSoon')}
            color={theme.colors.primary}
            linkText={t('home.viewProjects')}
            onPress={() => onNavigateToProjects('Completed')}
          />

          <StatusFilterCard
            label={t('status.Future')}
            count={futureProjects.length}
            subtitle={futureProjects.length ? t('home.preLaunch') : t('home.comingSoon')}
            color={theme.colors.accent}
            linkText={t('home.viewProjects')}
            onPress={() => onNavigateToProjects('Future')}
          />
        </View>
      </View>

      {/* 40 / 60 Landowner Partnership Spotlight using common PartnershipBanner */}
      <PartnershipBanner
        badgeLabel={t('home.partnerBadge')}
        title={t('home.partnerTitle')}
        description={t('home.partnerDesc')}
        ctaText={t('home.partnerCta')}
        onPressCta={onNavigateToServices}
      />

      {/* What We Do / Core Pillars */}
      <View style={styles.pillarsSection}>
        <SectionHeader title={t('home.whatWeDo')} />
        <View style={styles.pillarsGrid}>
          <View style={styles.pillarBox}>
            <Text style={styles.pillarIcon}><Icon name="apartment" /></Text>
            <Text style={styles.pillarTitle}>{t('home.pillarApartments')}</Text>
            <Text style={styles.pillarDesc}>{t('home.pillarApartmentsDesc')}</Text>
          </View>

          <View style={styles.pillarBox}>
            <Text style={styles.pillarIcon}><Icon name="villa" /></Text>
            <Text style={styles.pillarTitle}>{t('home.pillarVillas')}</Text>
            <Text style={styles.pillarDesc}>{t('home.pillarVillasDesc')}</Text>
          </View>
        </View>
      </View>

      {/* Why Choose SVCS? (Trust Badges) */}
      <View style={styles.trustSection}>
        <SectionHeader title={t('home.whyUs')} />
        <View style={styles.trustList}>
          <View style={styles.trustItem}>
            <Text style={styles.trustCheck}>✓</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.trustHeading}>{t('home.trust1')}</Text>
              <Text style={styles.trustDetail}>{t('home.trust1Desc')}</Text>
            </View>
          </View>

          <View style={styles.trustItem}>
            <Text style={styles.trustCheck}>✓</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.trustHeading}>{t('home.trust2')}</Text>
              <Text style={styles.trustDetail}>{t('home.trust2Desc')}</Text>
            </View>
          </View>

          <View style={styles.trustItem}>
            <Text style={styles.trustCheck}>✓</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.trustHeading}>{t('home.trust3')}</Text>
              <Text style={styles.trustDetail}>{t('home.trust3Desc')}</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Track Record Stats */}
      <View style={styles.statsBanner}>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{SVCS_COMPANY_INFO.experienceYears}</Text>
          <Text style={styles.statLabel}>{t('home.statYears')}</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{SVCS_COMPANY_INFO.projectsCompleted}</Text>
          <Text style={styles.statLabel}>{t('home.statProjects')}</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{SVCS_COMPANY_INFO.happyFamilies}</Text>
          <Text style={styles.statLabel}>{t('home.statFamilies')}</Text>
        </View>
      </View>

      {/* Direct Contact Banner */}
      <View style={styles.contactDeskBanner}>
        <Text style={styles.contactDeskTitle}>{t('home.contactTitle')}</Text>
        <Text style={styles.contactDeskSub}>{t('home.contactSub')}</Text>
        <TouchableOpacity
          style={styles.contactDeskBtn}
          onPress={onNavigateToContact}
          activeOpacity={0.88}
        >
          <Text style={styles.contactDeskBtnText}>{t('home.contactCta')}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default HomeScreen;
