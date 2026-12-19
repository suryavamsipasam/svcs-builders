// Indian mobile number helpers.
// Accepts "9966857625", "+91 99668 57625", "09966857625", "91-9966857625".

export const normalizeIndianMobile = (input) => {
  let digits = String(input || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  return digits;
};

export const isValidIndianMobile = (input) => /^[6-9]\d{9}$/.test(normalizeIndianMobile(input));

export const isValidEmail = (input) =>
  !input || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(input).trim());
