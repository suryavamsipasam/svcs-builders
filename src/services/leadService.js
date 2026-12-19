// Saves every form submission to a Google Sheet (or any webhook) so leads are
// never lost, even when the visitor does not press Send in WhatsApp.
//
// Set REACT_APP_LEAD_WEBHOOK_URL in .env.local to enable.
// Setup steps for Google Sheets: docs/lead-capture-setup.md
// When the URL is not set, submitLead() does nothing and returns false.

import { trackEvent } from './analytics';

const WEBHOOK_URL = process.env.REACT_APP_LEAD_WEBHOOK_URL;

export const isLeadCaptureEnabled = () => Boolean(WEBHOOK_URL);

/**
 * @param {'customer_inquiry'|'land_partnership'|'unit_enquiry'} type
 * @param {Record<string, string>} fields
 * @returns {Promise<boolean>} true if the request was sent
 */
export const submitLead = async (type, fields) => {
  trackEvent('generate_lead', { lead_type: type });
  if (!WEBHOOK_URL || typeof fetch === 'undefined') return false;

  const payload = {
    type,
    submittedAt: new Date().toISOString(),
    page: typeof window !== 'undefined' ? window.location.href : '',
    ...fields,
  };

  try {
    // text/plain + no-cors avoids a CORS preflight, which Google Apps Script
    // web apps do not answer. The response is opaque, so we cannot read it.
    await fetch(WEBHOOK_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    });
    return true;
  } catch (err) {
    return false;
  }
};
