import { useState, useEffect } from 'react';
import { useLang } from '../context/LangContext';
import { attributionFields } from '../utils/attribution';
import { postInquiry } from '../utils/api';
import ConsentCheckbox from './ConsentCheckbox';
import { formatCampPrice } from '../utils/price';

const EMPTY_FORM = { name: '', phone: '', email: '', message: '', website: '', consent: false };

export default function EnrollModal({ camp, onClose }) {
  const { lang, t } = useLang();
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [errKey, setErrKey] = useState('enroll.error');

  // Fresh form every time the modal opens for a camp — otherwise the
  // success screen from a previous enrollment blocks new submissions.
  useEffect(() => {
    if (camp) { setForm(EMPTY_FORM); setStatus('idle'); }
  }, [camp]);

  if (!camp) return null;

  function change(e) { setForm({ ...form, [e.target.name]: e.target.value }); }

  async function submit(e) {
    e.preventDefault();
    setStatus('loading');
    try {
      await postInquiry({
        ...form,
        camp_name: camp.countryLabel[lang] + ' — ' + camp.org,
        camp_price: camp.price,
        camp_currency: camp.currency === 'kzt' ? 'KZT' : 'USD',
        lang,
        ...attributionFields(),
      });
      setStatus('success');
    } catch (err) {
      setErrKey(err.key || 'enroll.error');
      setStatus('error');
    }
  }

  return (
    <div className="modal-overlay open" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" role="dialog" aria-modal="true" aria-labelledby="enroll-modal-title">
        <button className="modal-close" onClick={onClose} aria-label="Закрыть"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
        <h3 className="modal-title" id="enroll-modal-title">{t('enroll.title')}</h3>
        {camp && (
          <div className="modal-camp-info">
            <strong>{camp.countryLabel[lang]}</strong> — {camp.org}
            <span className="modal-camp-price"> · {t('price.from')} {formatCampPrice(camp)}</span>
          </div>
        )}

        {status === 'success' ? (
          <div className="modal-success">
            <div className="modal-success-icon"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
            <p>{t('enroll.success')}</p>
            <button className="btn-primary" onClick={onClose}>{t('modal.btn')}</button>
          </div>
        ) : (
          <form onSubmit={submit} className="enroll-form">
            {/* Honeypot: невидимое поле-ловушка для ботов */}
            <input type="text" name="website" value={form.website} onChange={change}
              style={{ position: 'absolute', left: '-9999px', width: 0, height: 0, opacity: 0 }}
              tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <div className="form-group">
              <label>{t('enroll.name')} *</label>
              <input name="name" value={form.name} onChange={change} required
                placeholder={t('enroll.name')} />
            </div>
            <div className="form-group">
              <label>{t('enroll.phone')} *</label>
              <input name="phone" type="tel" value={form.phone} onChange={change} required
                placeholder="+7 777 000 00 00" />
            </div>
            <div className="form-group">
              <label>{t('enroll.email')}</label>
              <input name="email" type="email" value={form.email} onChange={change}
                placeholder="email@example.com" />
            </div>
            <div className="form-group">
              <label>{t('enroll.msg')}</label>
              <textarea name="message" value={form.message} onChange={change} rows={3}
                placeholder="..." />
            </div>
            <ConsentCheckbox checked={form.consent} onChange={(consent) => setForm({ ...form, consent })} />
            {status === 'error' && <p className="form-error">{t(errKey)}</p>}
            <button type="submit" className="btn-primary btn-full" disabled={status === 'loading'}>
              {status === 'loading' ? '...' : t('enroll.submit')}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
