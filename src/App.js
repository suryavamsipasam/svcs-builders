import React, { useEffect, useRef } from 'react';
import {
  View,
  SafeAreaView,
  StatusBar,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { WelcomeScreen } from './screens/WelcomeScreen/WelcomeScreen';
import { HomeScreen } from './screens/HomeScreen/HomeScreen';
import { ProjectsScreen } from './screens/ProjectsScreen/ProjectsScreen';
import { ProjectDetailsModal } from './screens/ProjectsScreen/ProjectDetailsModal';
import { ServicesScreen } from './screens/ServicesScreen/ServicesScreen';
import { CustomerScreen } from './screens/CustomerScreen/CustomerScreen';
import { BottomNavBar } from './components/BottomNavBar/BottomNavBar';
import { PROJECTS_DATA } from './data/projectsData';
import { useHashRoute, buildHash } from './navigation/routes';
import { LanguageProvider } from './i18n/LanguageContext';
import { initAnalytics, trackPageView } from './services/analytics';
import styles from './App.styles';

export default function App() {
  return (
    <LanguageProvider>
      <AppShell />
    </LanguageProvider>
  );
}

function AppShell() {
  const { width: windowWidth } = useWindowDimensions();
  const isDesktop = Platform.OS === 'web' && windowWidth > 520;

  // The URL (hash) is the single source of truth for what is on screen,
  // so pages can be shared/bookmarked and the browser back button works.
  const [route, navigate, replaceRoute] = useHashRoute();
  const openedProjectInApp = useRef(false);

  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    trackPageView(buildHash(route).replace(/^#/, '') || '/');
  }, [route]);

  const currentTab = route.tab || 'home';
  const selectedProject = route.projectId
    ? PROJECTS_DATA.find((p) => p.id === route.projectId) || null
    : null;

  const goToTab = (tab) => navigate({ screen: 'tabs', tab });

  // Navigate to main tabs after clicking Explore on Welcome screen
  const handleExplore = () => goToTab('home');

  // Switch to projects tab with a pre-selected filter (Ongoing, Completed, Future)
  const handleNavigateToProjects = (status = 'Ongoing') =>
    navigate({ screen: 'tabs', tab: 'projects', status });

  // Open a specific project (adds a history entry, so Back closes it)
  const handleSelectProject = (project, initialTab = 'overview') => {
    openedProjectInApp.current = true;
    navigate({ screen: 'tabs', tab: 'projects', projectId: project.id, projectTab: initialTab });
  };

  const handleCloseProject = () => {
    if (openedProjectInApp.current && Platform.OS === 'web' && window.history.length > 1) {
      openedProjectInApp.current = false;
      window.history.back();
    } else {
      // Arrived via a shared link: there is no in-app page to go back to
      navigate({ screen: 'tabs', tab: 'projects' });
    }
  };

  // Tab switches inside a project update the URL without adding history entries
  const handleProjectTabChange = (projectTab) => {
    if (route.projectId) replaceRoute({ ...route, projectTab });
  };

  // Render active tab content
  const renderTabContent = () => {
    switch (currentTab) {
      case 'projects':
        return (
          <ProjectsScreen
            initialStatus={route.status || 'Ongoing'}
            onSelectProject={handleSelectProject}
          />
        );
      case 'services':
        return <ServicesScreen />;
      case 'customer':
        return <CustomerScreen />;
      case 'home':
      default:
        return (
          <HomeScreen
            onNavigateToProjects={handleNavigateToProjects}
            onSelectProject={handleSelectProject}
            onNavigateToServices={() => goToTab('services')}
            onNavigateToContact={() => goToTab('customer')}
          />
        );
    }
  };

  const isWelcome = route.screen === 'welcome' && !selectedProject;

  return (
    <View style={[styles.outerContainer, isWelcome && styles.outerContainerWelcome]}>
      <StatusBar
        barStyle={isWelcome ? 'light-content' : 'dark-content'}
        backgroundColor={isWelcome ? 'transparent' : '#FFFFFF'}
        translucent={isWelcome}
      />

      {/* Main Responsive Mobile Viewport Frame */}
      <View style={[styles.deviceFrame, isDesktop && styles.deviceFrameDesktop]}>
        {isWelcome ? (
          <WelcomeScreen onExplore={handleExplore} />
        ) : (
          <SafeAreaView style={styles.safeAreaTabs}>
            <View style={styles.tabsContainer}>
              {/* Active Screen Body */}
              <View style={styles.screenBody}>{renderTabContent()}</View>

              {/* Bottom Navigation Bar */}
              <BottomNavBar currentTab={currentTab} onSelectTab={goToTab} />
            </View>
          </SafeAreaView>
        )}

        {/* Project Details Modal */}
        {selectedProject && (
          <ProjectDetailsModal
            project={selectedProject}
            initialTab={route.projectTab || 'overview'}
            visible={!!selectedProject}
            onClose={handleCloseProject}
            onTabChange={handleProjectTabChange}
          />
        )}
      </View>
    </View>
  );
}
