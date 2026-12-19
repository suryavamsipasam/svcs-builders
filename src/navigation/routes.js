// Hash-based routes so pages can be shared and bookmarked, and the browser
// back button works. Hash routing needs no server configuration.
//
//   #/                         -> Welcome screen
//   #/home                     -> Home tab
//   #/projects[/Completed]     -> Projects tab (optional status filter)
//   #/services                 -> Services tab
//   #/contact                  -> Customer / contact tab
//   #/project/<id>[/<tab>]     -> Project details (tab: overview, units, pricing, ...)

import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';

const TAB_PATHS = { home: 'home', projects: 'projects', services: 'services', customer: 'contact' };
const PATH_TABS = { home: 'home', projects: 'projects', services: 'services', contact: 'customer' };
const STATUSES = ['Ongoing', 'Completed', 'Future'];

export const WELCOME_ROUTE = { screen: 'welcome', tab: 'home' };

export const parseHash = (hash) => {
  const parts = String(hash || '')
    .replace(/^#\/?/, '')
    .split('/')
    .filter(Boolean)
    .map((p) => decodeURIComponent(p));

  if (parts.length === 0) return WELCOME_ROUTE;

  if (parts[0] === 'project' && parts[1]) {
    return { screen: 'tabs', tab: 'projects', projectId: parts[1], projectTab: parts[2] || 'overview' };
  }

  const tab = PATH_TABS[parts[0]];
  if (!tab) return WELCOME_ROUTE;

  const route = { screen: 'tabs', tab };
  if (tab === 'projects' && STATUSES.includes(parts[1])) route.status = parts[1];
  return route;
};

export const buildHash = (route) => {
  if (!route || route.screen === 'welcome') return '#/';
  if (route.projectId) {
    const tabPart = route.projectTab && route.projectTab !== 'overview' ? `/${route.projectTab}` : '';
    return `#/project/${encodeURIComponent(route.projectId)}${tabPart}`;
  }
  const base = `#/${TAB_PATHS[route.tab] || 'home'}`;
  return route.tab === 'projects' && route.status ? `${base}/${route.status}` : base;
};

/** Full shareable URL for a route (web only). */
export const buildShareUrl = (route) => {
  if (typeof window === 'undefined') return '';
  const { origin, pathname } = window.location;
  return `${origin}${pathname}${buildHash(route)}`;
};

const isWeb = Platform.OS === 'web' && typeof window !== 'undefined';

/**
 * Returns [route, navigate, replace].
 * navigate() adds a browser history entry; replace() updates the URL silently.
 */
export const useHashRoute = () => {
  const [route, setRoute] = useState(() => (isWeb ? parseHash(window.location.hash) : WELCOME_ROUTE));

  useEffect(() => {
    if (!isWeb) return undefined;
    const onHashChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((next) => {
    if (!isWeb) {
      setRoute(next);
      return;
    }
    const hash = buildHash(next);
    if (window.location.hash === hash) {
      setRoute(next);
    } else {
      window.location.hash = hash; // fires hashchange -> setRoute
    }
  }, []);

  const replace = useCallback((next) => {
    if (isWeb) {
      window.history.replaceState(window.history.state, '', buildHash(next));
    }
    setRoute(next);
  }, []);

  return [route, navigate, replace];
};
