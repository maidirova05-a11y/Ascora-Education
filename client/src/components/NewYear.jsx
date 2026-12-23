import { useEffect, useRef, useState } from 'react';
import { useLang } from '../context/LangContext';
import { garland, newYear, readSnow, saveSnow, startLights, startSnow, ticks } from '../utils/newyear';
import './newyear.css';

/** Год поздравления или null вне сезона. Внутренние страницы запечены при сборке,
 * поэтому дату смотрим только в браузере, после гидратации. */
function useNewYear() {
  const [year, setYear] = useState(null);
  useEffect(() => setYear(newYear()), []);
  return year;
}

const LIGHTS = garland('#5b6b82', ['#ddbc6e', '#fff4d6', '#d8434f']);

/** Гирлянда по верхнему краю шапки — на всех страницах. */
export function Garland() {
  const year = useNewYear();
  useEffect(() => (year ? startLights() : undefined), [year]);
  if (!year) return null;
  return (
    <div className="ny-garland" aria-hidden="true">
      {LIGHTS.map((backgroundImage, i) => <i key={i} style={{ backgroundImage }} />)}
    </div>
  );
}

/** Снежинки Ascora: роза ветров и шесть самолётов, летящих из одной точки. */
const SNOW = {
  density: 13000,
  shapes: [
    { arm: 'M-1.7-2 0-10 1.7-2M1.7-2 4.4-4.4 2-1.7', n: 4 },
    { arm: 'M0 0V-10M0-8-1.9-6.2M0-8 1.9-6.2M0-4.8-1.1-3.7M0-4.8 1.1-3.7', n: 6 },
  ],
  colors: ['#fff', '#ddbc6e', '#dcebff', '#fff', '#ddbc6e'],
};

/** Самолёт в колпаке с хвостом из огоньков; летит носом вправо, центр — в (0, 0). */
function Plane() {
  return (
    <g>
      <path d="M-34-1Q-52 8-66 0T-100 2" fill="none" stroke="#c9a84c" strokeWidth="1.2" />
      {[[-46, 5, '#d8434f'], [-60, 4, '#ddbc6e'], [-75, -1, '#fff4d6'], [-90, 2, '#d8434f'], [-101, 3, '#ddbc6e']].map(([x, y, c]) => (
        <g key={x} className="ny-light" fill={c}><circle cx={x} cy={y} r="6" opacity=".25" /><circle cx={x} cy={y} r="2.8" /></g>
      ))}
      <path fill="#c9a84c" d="M-33-3-41-20H-32L-18-5Z" />
      <path fill="#fff" d="M-36-2C-30-8-10-9 14-9 28-9 36-4 38 0 36 5 26 8 10 8-14 8-30 5-36-2Z" />
      <path fill="#c9a84c" d="M-35-1C-20 3 10 4 37.5 1.6 34 5.6 26 8 10 8-14 8-30 5-35-1Z" />
      <path fill="#dfe7f0" d="M4 2-14 20H-6L18 3Z" />
      <path fill="#0a1628" d="M27-6.500Q33-4.5 35-2H26Z" />
      {[-14, -6, 2, 10, 18].map((x) => <circle key={x} cx={x} cy="-3" r="1.9" fill="#0a1628" />)}
      <path fill="#d8434f" d="M9-10C10-20 16-26 24-25 30-24 33-20 33-15L29-15C28-18 26-19 24-18 26-15 27-12 27-9Z" />
      <path stroke="#fff" strokeWidth="4.5" strokeLinecap="round" d="M9-9.5 27-8.5" />
      <circle cx="31.5" cy="-13" r="3" fill="#fff" />
    </g>
  );
}

/** Маршрут от дома к звезде: пунктир, по которому летит самолёт. Самолёт — отдельный слой, который двигает
 * видеокарта (transform по точкам пути): SMIL-анимация перерисовывала бы весь первый экран на каждом кадре. */
function Route({ cls, box: [bw, bh], d, from, to, rest, scale }) {
  const svg = useRef(null);
  const path = useRef(null);
  const plane = useRef(null);
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let fly = null;
    const place = () => {
      const k = svg.current.clientWidth / bw;
      const at = fly?.currentTime ?? 0;
      fly?.cancel();
      fly = null;
      if (!k) return; // этот маршрут скрыт на такой ширине экрана
      const pose = (x, y, a) => `translate(${x * k}px, ${y * k}px) rotate(${a}deg) scale(${scale * k})`;
      plane.current.style.transform = pose(rest[0], rest[1], 0);
      if (still) return;
      const N = 60;
      const len = path.current.getTotalLength();
      const frames = Array.from({ length: N + 1 }, (_, i) => {
        const t = i / N;
        const s = len * t * t * (3 - 2 * t);
        const p = path.current.getPointAtLength(s);
        const [q, r] = [path.current.getPointAtLength(Math.max(0, s - 1)), path.current.getPointAtLength(Math.min(len, s + 1))];
        return { transform: pose(p.x, p.y, (Math.atan2(r.y - q.y, r.x - q.x) * 180) / Math.PI), opacity: Math.min(1, t * 20, (1 - t) * 16) };
      });
      fly = plane.current.animate(frames, ticks(26000));
      fly.currentTime = at;
    };
    const ro = new ResizeObserver(place);
    ro.observe(svg.current);
    return () => { ro.disconnect(); fly?.cancel(); };
  }, [bw, d, rest, scale]);
  return (
    <div className={`ny-route ${cls}`}>
      <svg ref={svg} viewBox={`0 0 ${bw} ${bh}`}>
        <path ref={path} d={d} fill="none" stroke="#ddbc6e" strokeOpacity=".6" strokeWidth="1.5" strokeDasharray="2 9" strokeLinecap="round" />
        <circle cx={from[0]} cy={from[1]} r="4" fill="#ddbc6e" /><circle cx={from[0]} cy={from[1]} r="9" fill="none" stroke="#ddbc6e" strokeOpacity=".5" />
        <path transform={`translate(${to}) scale(${scale * 0.8})`} fill="#ddbc6e" d="M0-17 4.6-5.6 16.8-5 7.4 2.8 10.4 14.6 0 8-10.4 14.6-7.4 2.8-16.8-5-4.6-5.6Z" />
      </svg>
      <svg ref={plane} className="ny-plane" viewBox="-110 -30 150 60" width="150" height="60"><Plane /></svg>
    </div>
  );
}

const ROUTES = [
  { cls: 'wide', box: [1366, 420], scale: 1.25, from: [44, 404], to: [1300, 190], rest: [1010, 48], d: 'M44 404C90 130 420 26 760 34S1200 70 1300 190' },
  { cls: 'narrow', box: [390, 150], scale: 0.75, from: [18, 138], to: [366, 72], rest: [250, 38], d: 'M18 138C50 50 170 24 250 38S340 52 366 72' },
];

const TIERS = [[42, 92, 34], [20, 64, 26], [0, 40, 18]];
const BULBS = [[4, 22], [-6, 34], [9, 38], [1, 50], [15, 60], [-12, 61], [5, 72], [20, 86], [-4, 85], [-22, 87]];

function Fir({ x, h, lit = false }) {
  return (
    <g transform={`translate(${x} ${300 - h}) scale(${h / 100})`}>
      {TIERS.map(([t, b, w]) => {
        const k = t + (b - t) * 0.65;
        return (
          <g key={t}>
            <path fill={lit ? '#1d4a5c' : '#142f4c'} d={`M0 ${t}Q${w * 0.3} ${k} ${w} ${b}Q0 ${b + 7} ${-w} ${b}Q${-w * 0.3} ${k} 0 ${t}Z`} />
            <path fill="#e6eefb" opacity={lit ? 0.85 : 0.5} d={`M0 ${t}Q${-w * 0.3} ${k} ${-w} ${b}Q${-w * 0.62} ${b + 2} ${-w * 0.5} ${b - 5}Q${-w * 0.3} ${b - 2} ${-w * 0.22} ${b - 12}Q0 ${k - 6} 0 ${t}Z`} />
          </g>
        );
      })}
      {lit && BULBS.map(([cx, cy], i) => <circle key={cy} className="ny-light" cx={cx} cy={cy} r="2" fill={['#ddbc6e', '#fff4d6', '#ff5a66'][i % 3]} />)}
      {lit && <path fill="#ddbc6e" transform="translate(0 -2) scale(.5)" d="M0-17 4.6-5.6 16.8-5 7.4 2.8 10.4 14.6 0 8-10.4 14.6-7.4 2.8-16.8-5-4.6-5.600Z" />}
    </g>
  );
}

/** Зимняя сцена первого экрана: маршрут с самолётом, ели по краям, снегопад и сугроб. */
export function WinterScene({ snow }) {
  const year = useNewYear();
  const sky = useRef(null);
  const active = Boolean(year) && snow;
  useEffect(() => (active && sky.current ? startSnow(sky.current, SNOW) : undefined), [active]);
  if (!year) return null;
  return (
    <div className="ny-scene" aria-hidden="true">
      {ROUTES.map((r) => <Route key={r.cls} {...r} />)}
      <svg className="ny-firs l" viewBox="0 0 300 300"><Fir x={196} h={96} /><Fir x={36} h={170} /><Fir x={112} h={232} lit /><Fir x={164} h={120} /></svg>
      <svg className="ny-firs r" viewBox="0 0 300 300"><Fir x={92} h={92} /><Fir x={262} h={236} /><Fir x={196} h={176} lit /><Fir x={136} h={112} /></svg>
      <svg className="ny-drift" viewBox="0 0 1200 60" preserveAspectRatio="none"><path d="M0 34Q180 6 420 32T820 28Q1020 2 1200 20V60H0Z" /></svg>
      {active && <div className="ny-snow" ref={sky} />}
    </div>
  );
}

export function useSnow() {
  return useState(readSnow);
}

/** Поздравление над заголовком и выключатель снега. */
export function Greeting({ snow, onSnow }) {
  const { t } = useLang();
  const year = useNewYear();
  if (!year) return null;
  const label = t(snow ? 'ny.snowOff' : 'ny.snowOn');
  return (
    <p className="ny-greeting">
      <span>{t('ny.greeting').replace('{year}', year)}</span>
      <button type="button" aria-label={label} title={label} data-on={snow} onClick={() => { saveSnow(!snow); onSnow(!snow); }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17M9 3.500l3 3 3-3M9 20.500l3-3 3 3M3.2 10.600l4.1-1.1-1.1-4.100M20.8 13.400l-4.1 1.1 1.1 4.100M20.8 10.600l-4.1-1.1 1.1-4.100M3.2 13.400l4.1 1.1-1.1 4.1" />
        </svg>
      </button>
    </p>
  );
}
