/*
 * Отправка трёх форм заявки. Заявка сохраняется только на нашем сервере в Казахстане —
 * в админке AZ Group (azgroup.kz). Копии в сторонние сервисы не отправляются.
 */
const AZGROUP_LEADS = 'https://www.azgroup.kz/api/leads';

const ERROR_KEYS = {
  RATE_LIMITED: 'enroll.error.rate',
  VALIDATION: 'enroll.error.invalid',
};

/** Resolves once the request is stored; throws an Error whose `key` is the i18n key to show. */
export async function postInquiry(b) {
  const price = b.camp_price ? `Стоимость: от ${b.camp_price} ${b.camp_currency || ''}`.trim() : '';
  const message = [b.message, b.email && `E-mail: ${b.email}`, price].filter(Boolean).join('\n');
  let res;
  try {
    res = await fetch(AZGROUP_LEADS, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: b.name.slice(0, 120),
        phone: b.phone.replace(/[^\d+]/g, ''),
        topic: (b.camp_name ? `Ascora — ${b.camp_name}` : 'Ascora — консультация').slice(0, 120),
        message: message.slice(0, 2000),
        page: b.page?.slice(0, 200),
        lang: b.lang === 'kz' ? 'kk' : b.lang,
        referrer: b.referrer,
        utm: { source: b.utm_source, medium: b.utm_medium, campaign: b.utm_campaign, term: b.utm_term, content: b.utm_content },
        pdConsent: b.consent === true,
        website: b.website,
      }),
    });
  } catch {
    throw Object.assign(new Error('network'), { key: 'enroll.error' });
  }
  if (res.ok) return;
  const key = res.status === 429 ? ERROR_KEYS.RATE_LIMITED : res.status === 422 ? ERROR_KEYS.VALIDATION : 'enroll.error';
  throw Object.assign(new Error(`HTTP ${res.status}`), { key });
}
