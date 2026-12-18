import { PILLARS } from '../data';

export interface RadarSeries {
  id: string;
  label: string;
  color: string;
  values: number[];
  dashed?: boolean;
  primary?: boolean;
}

const W = 460;
const H = 390;
const CX = 230;
const CY = 202;
const R = 122;
const N = PILLARS.length;

function point(index: number, value: number, radius = R) {
  const angle = -Math.PI / 2 + (index * 2 * Math.PI) / N;
  const r = (Math.max(0, Math.min(100, value)) / 100) * radius;
  return [CX + Math.cos(angle) * r, CY + Math.sin(angle) * r] as const;
}

function polygon(values: number[]) {
  return values.map((v, i) => point(i, v).join(',')).join(' ');
}

export function RadarChart({ series }: { series: RadarSeries[] }) {
  const rings = [25, 50, 75, 100];
  return (
    <svg className="radar-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Radar chart comparing sites across content, breadth, local, tech and speed">
      {/* Rings */}
      {rings.map((ring) => (
        <polygon
          key={ring}
          points={PILLARS.map((_, i) => point(i, ring).join(',')).join(' ')}
          fill={ring === 100 ? 'rgba(20,40,68,0.018)' : 'none'}
          stroke="rgba(20,40,68,0.10)"
          strokeWidth={ring === 100 ? 1.2 : 1}
        />
      ))}
      {/* Spokes */}
      {PILLARS.map((_, i) => {
        const [x, y] = point(i, 100);
        return <line key={i} x1={CX} y1={CY} x2={x} y2={y} stroke="rgba(20,40,68,0.10)" strokeWidth={1} />;
      })}
      {/* Ring tick labels on the top axis */}
      {rings.slice(0, 3).map((ring) => {
        const [x, y] = point(0, ring);
        return (
          <text key={ring} className="radar-tick" x={x + 5} y={y + 3}>
            {ring}
          </text>
        );
      })}
      {/* Series */}
      {series.map((s) => {
        const isAvg = s.dashed;
        return (
          <g key={s.id}>
            <polygon
              points={polygon(s.values)}
              fill={s.color}
              fillOpacity={s.primary ? 0.15 : isAvg ? 0.05 : 0.07}
              stroke={s.color}
              strokeWidth={s.primary ? 2.6 : 1.8}
              strokeDasharray={isAvg ? '5 5' : undefined}
              strokeLinejoin="round"
            />
            {s.primary &&
              s.values.map((v, i) => {
                const [x, y] = point(i, v);
                return <circle key={i} cx={x} cy={y} r={4.2} fill={s.color} stroke="#fffdf9" strokeWidth={2} />;
              })}
          </g>
        );
      })}
      {/* Axis labels */}
      {PILLARS.map((p, i) => {
        const [x, y] = point(i, 100, R + 30);
        const anchor = x > CX + 6 ? 'start' : x < CX - 6 ? 'end' : 'middle';
        return (
          <g key={p.key}>
            <text className="radar-axis-label" x={x} y={y} textAnchor={anchor}>
              {p.short}
            </text>
            <text className="radar-axis-weight" x={x} y={y + 12} textAnchor={anchor}>
              {p.weight}% weight
            </text>
          </g>
        );
      })}
    </svg>
  );
}
