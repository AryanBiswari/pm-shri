import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { getUnitLabel } from '../../utils/labels';
import Tilt3D from '../common/Tilt3D';

export default function StatsStrip({ stats = [] }) {
  const { lang, pick } = useLanguage();

  if (!stats.length) return null;

  return (
    <section className="container stats-strip" aria-label="School key statistics">
      <div className="grid grid-4">
        {stats.map((stat, idx) => (
          <Tilt3D
            key={stat.id}
            className={`stat-card reveal stagger-${Math.min(idx + 1, 6)}`}
            maxTilt={6}
            scale={1.02}
          >
            <div>
              <span className="stat-value">{stat.value}</span>
              {stat.unit && <span className="stat-unit">{getUnitLabel(stat.unit, lang)}</span>}
            </div>
            <div className="stat-label">{pick(stat, 'label')}</div>
          </Tilt3D>
        ))}
      </div>
    </section>
  );
}
