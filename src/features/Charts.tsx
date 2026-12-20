import { type ReactNode } from 'react';
import { type Language } from '../models';
export function MetricStrip({ items }: { items: Array<{ label: string; value: ReactNode }> }) {
  return (
    <dl className="metric-strip">
      {items.map((item) => (
        <div key={item.label}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
export function ChartSection({ title, children, note }: { title: string; children: ReactNode; note?: string }) {
  return (
    <section className="chart-section">
      <h2>{title}</h2>
      <div className="chart-frame">{children}</div>
      {note && <p className="notice">{note}</p>}
    </section>
  );
}
export function ChartTooltip({
  active,
  payload,
  label,
  language,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
  language: Language;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <strong>{label}</strong>
      {payload.map((item) => (
        <span key={item.name} style={{ color: item.color }}>
          {item.name}: {Number(item.value).toLocaleString(language === 'zh' ? 'zh-TW' : 'en-US')}
        </span>
      ))}
    </div>
  );
}
