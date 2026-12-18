import type { CSSProperties, ReactNode } from 'react';
import { asset } from '../data';
import type { Site } from '../types';

export function SiteLogo({ site, size = 'md', className = '' }: { site: Site; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  return (
    <span className={`site-logo ${size === 'sm' ? 'sm' : size === 'lg' ? 'lg' : ''} ${className}`} style={{ background: site.logoBg }}>
      <img src={asset(site.logo)} alt={`${site.name} logo`} loading="lazy" />
    </span>
  );
}

export function ScoreRing({
  score,
  size = 132,
  stroke = 11,
  color = '#e7762d',
  track,
  dark = false,
  className = '',
  children,
}: {
  score: number;
  size?: number;
  stroke?: number;
  color?: string;
  track?: string;
  dark?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - Math.max(0, Math.min(100, score)) / 100);
  const style = track ? ({ ['--ring-track' as string]: track } as CSSProperties) : undefined;
  return (
    <div className={`score-ring ${dark ? 'dark' : ''} ${className}`} style={{ width: size, height: size, ...style }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle className="ring-track" cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track ?? undefined} strokeWidth={stroke} style={track ? { stroke: track } : undefined} />
        <circle
          className="ring-val"
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeDasharray={c}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="score-ring-center">{children}</div>
    </div>
  );
}

export function Pill({ children, tone = '', title }: { children: ReactNode; tone?: string; title?: string }) {
  return (
    <span className={`pill ${tone}`} title={title}>
      {children}
    </span>
  );
}
