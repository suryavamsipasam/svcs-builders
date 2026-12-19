// Google Analytics 4 (optional).
// Set REACT_APP_GA_MEASUREMENT_ID=G-XXXXXXXXXX in .env.local to enable.
// When the ID is not set, every call here is a silent no-op.

const GA_ID = process.env.REACT_APP_GA_MEASUREMENT_ID;
let initialized = false;

const isBrowser = () => typeof window !== 'undefined' && typeof document !== 'undefined';

export const initAnalytics = () => {
  if (initialized || !GA_ID || !isBrowser()) return;
  initialized = true;

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments); // eslint-disable-line prefer-rest-params
  };
  window.gtag('js', new Date());
  // Page views are sent manually on route changes (hash routing).
  window.gtag('config', GA_ID, { send_page_view: false });
};

export const trackEvent = (name, params = {}) => {
  if (!initialized || !window.gtag) return;
  window.gtag('event', name, params);
};

export const trackPageView = (path) => {
  if (!initialized || !window.gtag) return;
  window.gtag('event', 'page_view', {
    page_path: path,
    page_location: window.location.href,
    page_title: document.title,
  });
};
