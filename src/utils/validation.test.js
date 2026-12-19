import { isValidIndianMobile, normalizeIndianMobile, isValidEmail } from './validation';

test.each(['9966857625', '+91 99668 57625', '09966857625', '91-9966857625', '+919949677625'])(
  'accepts valid mobile %s',
  (n) => expect(isValidIndianMobile(n)).toBe(true)
);

test.each(['', '12345', '5966857625', '99668576251', 'abcdefghij'])('rejects invalid mobile %s', (n) =>
  expect(isValidIndianMobile(n)).toBe(false)
);

test('normalizes to 10 digits', () => {
  expect(normalizeIndianMobile('+91 99668 57625')).toBe('9966857625');
});

test('email is optional but must be valid when given', () => {
  expect(isValidEmail('')).toBe(true);
  expect(isValidEmail('a@b.com')).toBe(true);
  expect(isValidEmail('not-an-email')).toBe(false);
});
