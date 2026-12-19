import { parseHash, buildHash } from './routes';

test('empty hash is the welcome screen', () => {
  expect(parseHash('')).toEqual({ screen: 'welcome', tab: 'home' });
  expect(parseHash('#/')).toEqual({ screen: 'welcome', tab: 'home' });
});

test('parses tabs and project links', () => {
  expect(parseHash('#/contact')).toEqual({ screen: 'tabs', tab: 'customer' });
  expect(parseHash('#/projects/Completed')).toEqual({ screen: 'tabs', tab: 'projects', status: 'Completed' });
  expect(parseHash('#/project/svcs-royal-residency/units')).toEqual({
    screen: 'tabs',
    tab: 'projects',
    projectId: 'svcs-royal-residency',
    projectTab: 'units',
  });
});

test('unknown paths fall back to welcome', () => {
  expect(parseHash('#/nope').screen).toBe('welcome');
});

test('round-trips', () => {
  ['#/home', '#/services', '#/contact', '#/projects/Future', '#/project/svcs-royal-residency/pricing'].forEach(
    (h) => expect(buildHash(parseHash(h))).toBe(h)
  );
  expect(buildHash({ projectId: 'x', projectTab: 'overview' })).toBe('#/project/x');
});
