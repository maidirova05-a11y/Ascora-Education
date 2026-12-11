import { useLang } from '../context/LangContext';

/**
 * Даты мероприятий Ascora из календаря AZ Group 2026–2027 (PDF «Календарь событий 2026–2027»).
 * end — последний день (ГГГГ-ММ-ДД): после него событие показывается как прошедшее.
 */
const EVENTS = [
  { id: 'fest-sep', end: '2026-09-30', name: 'Ascora Fest',
    date: { ru: 'Сентябрь 2026', kz: '2026 жылғы қыркүйек', en: 'September 2026' },
    what: { ru: 'Выставка об образовании', kz: 'Білім беру көрмесі', en: 'Education fair' },
    place: { ru: 'Астана', kz: 'Астана', en: 'Astana' } },
  { id: 'fest-jan', end: '2027-01-31', name: 'Ascora Fest',
    date: { ru: 'Январь 2027', kz: '2027 жылғы қаңтар', en: 'January 2027' },
    what: { ru: 'Выставка об образовании', kz: 'Білім беру көрмесі', en: 'Education fair' },
    place: { ru: 'Астана', kz: 'Астана', en: 'Astana' } },
  { id: 'intl-summer', end: '2027-08-31', name: 'Ascora International',
    date: { ru: 'Лето 2027 · летние каникулы', kz: '2027 жылғы жаз · жазғы демалыс', en: 'Summer 2027 · summer holidays' },
    what: { ru: 'Зарубежные лагеря и образование', kz: 'Шетелдік лагерьлер және білім беру', en: 'Camps and education abroad' },
    place: { ru: 'Европа, Азия, США и другие страны', kz: 'Еуропа, Азия, АҚШ және басқа елдер', en: 'Europe, Asia, the USA and other countries' } },
];

const TEXT = {
  ru: { label: 'Календарь', h2: 'Мероприятия <em>2026–2027</em>', past: 'Прошло' },
  kz: { label: 'Күнтізбе', h2: '2026–2027 <em>іс-шаралары</em>', past: 'Өтті' },
  en: { label: 'Calendar', h2: 'Events <em>2026–2027</em>', past: 'Past' },
};

const todayAstana = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Almaty', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());

export default function Calendar() {
  const { lang } = useLang();
  const L = TEXT[lang] ? lang : 'ru';
  const today = todayAstana();

  return (
    <section id="calendar">
      <div className="container">
        <div className="section-label">{TEXT[L].label}</div>
        <h2 dangerouslySetInnerHTML={{ __html: TEXT[L].h2 }} />
        <ul className="cal-grid">
          {EVENTS.map((e) => {
            const past = e.end < today;
            return (
              <li key={e.id} className={`cal-item fade-up${past ? ' past' : ''}`}>
                <div className="cal-date">{e.date[L]}</div>
                <h3>{e.name}</h3>
                <p>{e.what[L]}</p>
                <div className="cal-place">{e.place[L]}{past && <span className="cal-past">{TEXT[L].past}</span>}</div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
