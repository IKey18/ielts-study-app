'use client';
import type { WritingTask1 } from '@/types';

interface Props { task: WritingTask1; }

const W = 420, H = 220;
const ML = 52, MR = 16, MT = 14, MB = 42;
const PW = W - ML - MR;
const PH = H - MT - MB;
const PAL = ['#006DAE', '#3F6B4E', '#C8A878', '#9A3A2E', '#6B8EC9', '#A67C52'];

function yTicks(max: number, n = 5) {
  const step = Math.ceil(max / n / 10) * 10 || Math.ceil(max / n);
  return Array.from({ length: n + 1 }, (_, i) => i * step);
}
function sy(v: number, max: number) { return MT + PH - (v / max) * PH; }

function LineChart({ headers, rows }: { headers: string[]; rows: string[][] }) {
  const series = headers.slice(1);
  const vals = rows.flatMap(r => r.slice(1).map(Number));
  const max = Math.ceil(Math.max(...vals) * 1.1);
  const ticks = yTicks(max);
  const sx = (i: number) => ML + (i / (rows.length - 1)) * PW;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ maxHeight: 220 }}>
      {ticks.map(t => (
        <g key={t}>
          <line x1={ML} x2={ML + PW} y1={sy(t, max)} y2={sy(t, max)} stroke="currentColor" strokeOpacity=".1" strokeWidth="1" />
          <text x={ML - 5} y={sy(t, max) + 4} textAnchor="end" fontSize="9" fill="currentColor" opacity=".6">{t}</text>
        </g>
      ))}
      <line x1={ML} x2={ML} y1={MT} y2={MT + PH} stroke="currentColor" strokeWidth="1" opacity=".3" />
      <line x1={ML} x2={ML + PW} y1={MT + PH} y2={MT + PH} stroke="currentColor" strokeWidth="1" opacity=".3" />
      {rows.map((r, i) => (
        <text key={i} x={sx(i)} y={MT + PH + 13} textAnchor="middle" fontSize="9" fill="currentColor" opacity=".6"
          transform={rows.length > 7 ? `rotate(-30,${sx(i)},${MT + PH + 13})` : ''}>
          {r[0]}
        </text>
      ))}
      {series.map((label, si) => {
        const pts = rows.map((r, i) => `${sx(i)},${sy(Number(r[si + 1]) || 0, max)}`).join(' ');
        return (
          <g key={si}>
            <polyline points={pts} fill="none" stroke={PAL[si]} strokeWidth="2.5" strokeLinejoin="round" />
            {rows.map((r, i) => (
              <circle key={i} cx={sx(i)} cy={sy(Number(r[si + 1]) || 0, max)} r="3.5" fill={PAL[si]} />
            ))}
          </g>
        );
      })}
      {series.map((label, si) => (
        <g key={si} transform={`translate(${ML + si * Math.floor(PW / series.length)},${H - 8})`}>
          <rect x="0" y="-5" width="18" height="3" fill={PAL[si]} rx="1" />
          <text x="22" y="0" fontSize="9" fill="currentColor" opacity=".7">{label}</text>
        </g>
      ))}
    </svg>
  );
}

function BarChart({ headers, rows }: { headers: string[]; rows: string[][] }) {
  const series = headers.slice(1);
  const vals = rows.flatMap(r => r.slice(1).map(Number));
  const max = Math.ceil(Math.max(...vals) * 1.15);
  const ticks = yTicks(max);
  const gw = PW / rows.length;
  const pad = gw * 0.12;
  const bw = (gw - pad * 2) / series.length;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ maxHeight: 220 }}>
      {ticks.map(t => (
        <g key={t}>
          <line x1={ML} x2={ML + PW} y1={sy(t, max)} y2={sy(t, max)} stroke="currentColor" strokeOpacity=".1" strokeWidth="1" />
          <text x={ML - 5} y={sy(t, max) + 4} textAnchor="end" fontSize="9" fill="currentColor" opacity=".6">{t}</text>
        </g>
      ))}
      <line x1={ML} x2={ML} y1={MT} y2={MT + PH} stroke="currentColor" strokeWidth="1" opacity=".3" />
      <line x1={ML} x2={ML + PW} y1={MT + PH} y2={MT + PH} stroke="currentColor" strokeWidth="1" opacity=".3" />
      {rows.map((r, gi) => {
        const gx = ML + gi * gw + pad;
        return (
          <g key={gi}>
            {series.map((_, si) => {
              const v = Number(r[si + 1]) || 0;
              const by = sy(v, max);
              return <rect key={si} x={gx + si * bw} y={by} width={bw - 1} height={MT + PH - by} fill={PAL[si]} rx="1" />;
            })}
            <text x={gx + (series.length * bw) / 2} y={MT + PH + 13} textAnchor="middle" fontSize="9" fill="currentColor" opacity=".6">{r[0]}</text>
          </g>
        );
      })}
      {series.map((label, si) => (
        <g key={si} transform={`translate(${ML + si * Math.floor(PW / series.length)},${H - 8})`}>
          <rect x="0" y="-6" width="10" height="9" fill={PAL[si]} rx="1" />
          <text x="13" y="0" fontSize="9" fill="currentColor" opacity=".7">{label}</text>
        </g>
      ))}
    </svg>
  );
}

function PieChart({ rows }: { rows: string[][] }) {
  const cx = W / 2, cy = H / 2 - 8, r = Math.min(PW, PH) / 2 + 10;
  const values = rows.map(row => Number(row[1]) || 0);
  const total  = values.reduce((s, v) => s + v, 0) || 1;

  // Cumulative start angle per slice, derived rather than accumulated in place,
  // so the map callback stays pure.
  const starts = values.reduce<number[]>(
    (acc, v) => [...acc, acc[acc.length - 1] + (v / total) * Math.PI * 2],
    [-Math.PI / 2],
  );

  const slices = rows.map((row, i) => {
    const pct = values[i] / total;
    const a0 = starts[i], a1 = starts[i + 1];
    const mid = (a0 + a1) / 2;
    const x1 = cx + r * Math.cos(a0), y1 = cy + r * Math.sin(a0);
    const x2 = cx + r * Math.cos(a1), y2 = cy + r * Math.sin(a1);
    const lx = cx + (r + 22) * Math.cos(mid), ly = cy + (r + 22) * Math.sin(mid);
    return { d: `M${cx} ${cy} L${x1} ${y1} A${r} ${r} 0 ${pct > .5 ? 1 : 0} 1 ${x2} ${y2}Z`, label: row[0], pct, lx, ly, color: PAL[i % PAL.length] };
  });
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ maxHeight: 220 }}>
      {slices.map((s, i) => (
        <g key={i}>
          <path d={s.d} fill={s.color} stroke="white" strokeWidth="1.5" />
          <text x={s.lx} y={s.ly - 2} textAnchor="middle" fontSize="9" fill="currentColor" opacity=".8">{s.label}</text>
          <text x={s.lx} y={s.ly + 10} textAnchor="middle" fontSize="8" fill="currentColor" opacity=".6">{Math.round(s.pct * 100)}%</text>
        </g>
      ))}
    </svg>
  );
}

export function Task1Chart({ task }: Props) {
  const t = task.topic.toLowerCase();
  const { headers, rows } = task.chartData;
  if (t.includes('pie')) return <PieChart rows={rows} />;
  if (t.includes('line')) return <LineChart headers={headers} rows={rows} />;
  if (t.includes('bar')) return <BarChart headers={headers} rows={rows} />;
  return null;
}
