/*
 * Отправка трёх форм заявки. Сначала заявка сохраняется в общей админке AZ Group
 * (azgroup.kz, сервер в Казахстане), затем копия уходит на сервер Ascora
 * (база сайта, Битрикс24, Google Таблицы). Ошибка показывается, только если
 * заявка не сохранилась нигде.
 *
 * The server answers every failure as { error, code } (server/errors.js); this
 * maps the code to the i18n key of the message the visitor should read, so a rate
 * limit or a bad phone number is not reported as a generic "sending error".
 */
const AZGROUP_LEADS = 'https://www.azgroup.kz/api/leads';

const ERROR_KEYS = {
  RATE_LIMITED: 'enroll.error.rate',
  VALIDATION: 'enroll.error.invalid',
};

async function sendToAzGroup(b) {
  const price = b.camp_price ? `Стоимость: от ${b.camp_price} ${b.camp_currency || ''}`.trim() : '';
  const message = [b.message, b.email && `E-mail: ${b.email}`, price].filter(Boolean).join('\n');
  try {
    const res = await fetch(AZGROUP_LEADS, {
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
    return res.ok;
  } catch {
    return false;
  }
}

/** Resolves once the request is stored; throws an Error whose `key` is the i18n key to show. */
export async function postInquiry(body) {
  const saved = await sendToAzGroup(body);
  let res;
  try {
    res = await fetch('/api/inquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    if (saved) return;
    throw Object.assign(new Error('network'), { key: 'enroll.error' });
  }
  if (res.ok || saved) return;
  const data = await res.json().catch(() => ({}));
  throw Object.assign(new Error(data.code || `HTTP ${res.status}`), {
    key: ERROR_KEYS[data.code] || (res.status === 429 ? ERROR_KEYS.RATE_LIMITED : 'enroll.error'),
  });
}
