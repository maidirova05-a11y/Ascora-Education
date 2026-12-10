import { useLang } from '../context/LangContext';

/*
 * Согласие на обработку персональных данных: отдельная, заранее не отмеченная
 * галочка — без неё браузер не отправит форму (required), а сервер не примет заявку.
 * Полный текст согласия и политика оператора (ТОО «AZ GROUP LLC») — на azgroup.kz.
 */
export default function ConsentCheckbox({ checked, onChange }) {
  const { lang, t } = useLang();
  const az = 'https://www.azgroup.kz' + (lang === 'kz' ? '/kk' : lang === 'en' ? '/en' : '');
  return (
    <label className="consent-check">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} required />
      <span>
        {t('consent.before')}
        <a href={`${az}/consent`} target="_blank" rel="noopener">{t('consent.link')}</a>
        {t('consent.middle')}
        <a href="/privacy" target="_blank" rel="noopener">{t('consent.policy')}</a>
        {t('consent.after')}
      </span>
    </label>
  );
}
