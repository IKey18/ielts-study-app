'use client';
import type { WritingTask1 } from '@/types';

interface Props { task: WritingTask1; }

const W = 420, H = 220;
const ML = 52, MR = 16, MT = 14, MB = 42;
const PW = W - ML - MR;
const PH = H - MT - MB;
const PAL = ['#006DAE', '#3F6B4E', '#C8A878', '#9A3A2E', '#6B8EC9', '#A67C52'];

/** Round steps that leave at most six gaps below `max`, whether it is 10 hours or 90%. */
function yTicks(max: number) {
  const step = [1, 2, 5, 10, 20, 50].find(s => max / s <= 6) ?? 100;
  return Array.from({ length: Math.floor(max / step) + 1 }, (_, i) => i * step);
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

/** One pie for each column of figures, sharing a legend. */
function PieChart({ headers, rows }: { headers: string[]; rows: string[][] }) {
  const pies = headers.slice(1);
  const r  = 62;
  const cy = 98;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ maxHeight: 220 }}>
      {pies.map((title, pi) => {
        const cx = (W / pies.length) * (pi + 0.5);
        const values = rows.map(row => Number(row[pi + 1]) || 0);
        const total  = values.reduce((s, v) => s + v, 0) || 1;

        // Cumulative start angle per slice, derived rather than accumulated in
        // place, so the map callback stays pure.
        const starts = values.reduce<number[]>(
          (acc, v) => [...acc, acc[acc.length - 1] + (v / total) * Math.PI * 2],
          [-Math.PI / 2],
        );
        return (
          <g key={title}>
            <text x={cx} y={12} textAnchor="middle" fontSize="11" fontWeight="600" fill="currentColor" opacity=".8">{title}</text>
            {rows.map((row, i) => {
              const a0 = starts[i], a1 = starts[i + 1], mid = (a0 + a1) / 2;
              const at = (a: number, d: number) => `${cx + d * Math.cos(a)} ${cy + d * Math.sin(a)}`;
              const large = values[i] / total > .5 ? 1 : 0;
              return (
                <g key={row[0]}>
                  <path d={`M${cx} ${cy} L${at(a0, r)} A${r} ${r} 0 ${large} 1 ${at(a1, r)}Z`} fill={PAL[i % PAL.length]} stroke="white" strokeWidth="1.5" />
                  <text x={cx + (r + 13) * Math.cos(mid)} y={cy + (r + 11) * Math.sin(mid) + 3} textAnchor="middle" fontSize="9" fill="currentColor" opacity=".8">
                    {values[i]}%
                  </text>
                </g>
              );
            })}
          </g>
        );
      })}
      {rows.map((row, i) => (
        <g key={row[0]} transform={`translate(${16 + i * Math.floor((W - 32) / rows.length)},${H - 10})`}>
          <rect x="0" y="-7" width="9" height="9" fill={PAL[i % PAL.length]} rx="1" />
          <text x="13" y="1" fontSize="9" fill="currentColor" opacity=".7">{row[0]}</text>
        </g>
      ))}
    </svg>
  );
}

export function Task1Chart({ task }: Props) {
  const t = task.topic.toLowerCase();
  const { headers, rows } = task.chartData;
  if (t.includes('pie')) return <PieChart headers={headers} rows={rows} />;
  if (t.includes('line')) return <LineChart headers={headers} rows={rows} />;
  if (t.includes('bar')) return <BarChart headers={headers} rows={rows} />;
  return null;
}
