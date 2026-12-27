// Count contact intent only. Never forward the link, phone number or message.
document.addEventListener('click', (event) => {
  if (!event.isTrusted || event.defaultPrevented || !(event.target instanceof Element)) return;
  const link = event.target.closest('a[href^="tel:"], a[href^="sms:"]');
  if (!link || typeof window.gtag !== 'function') return;
  const sms = link.protocol === 'sms:';
  // The partners page also has a working phone link for another practice.
  // Match the office destination locally and ignore any SMS body or query.
  const number = link.pathname.replace(/[\s().-]/g, '');
  if (number !== (sms ? '+18479297040' : '+18472300045')) return;

  try {
    window.gtag('event', sms ? 'click_to_text' : 'click_to_call', {
      send_to: 'G-N367CP9MSE',
      contact_method: sms ? 'sms' : 'phone',
      language: document.documentElement.lang === 'sr' ? 'sr' : 'en',
    });
  } catch {
    // Analytics must never interrupt the native link.
  }
});
