import { calculateEmi, formatINR } from './EmiCalculator';

test('EMI matches the standard formula', () => {
  // ₹30,00,000 at 8.5% for 20 years ≈ ₹26,035/month
  expect(Math.round(calculateEmi(3000000, 8.5, 20))).toBe(26035);
});

test('zero interest splits principal evenly', () => {
  expect(calculateEmi(120000, 0, 1)).toBe(10000);
});

test('no loan means no EMI', () => {
  expect(calculateEmi(0, 8.5, 20)).toBe(0);
});

test('formats in Indian style', () => {
  expect(formatINR(4560000)).toBe('₹45,60,000');
  expect(formatINR(0)).toBe('—');
});
