// Updated with AG Charts
import React, { useState, useEffect } from 'react';
import { AgGauge } from 'ag-charts-react';
import {
  ModuleRegistry,
} from 'ag-charts-community';
import {
  AllGaugeModule,
  AnimationModule,
  ContextMenuModule,
  CrosshairModule,
  LegendModule,
} from 'ag-charts-enterprise';
import { motion, AnimatePresence } from 'framer-motion';

ModuleRegistry.registerModules([
  AllGaugeModule,
  AnimationModule,
  CrosshairModule,
  LegendModule,
  ContextMenuModule,
]);

const getRiskProfile = (v) => {
  if (v <= 3) return {
    label: 'Conservateur',
    color: '#0ea5e9',
    allocation: '80% Obligataire / 20% Actions',
    volatility: '2.4% - 4.1%',
    desc: 'Préservation du capital',
  };
  if (v <= 7) return {
    label: 'Équilibré',
    color: '#eab308',
    allocation: '40% Obligataire / 60% Actions',
    volatility: '6.5% - 9.2%',
    desc: 'Croissance modérée ciblée',
  };
  return {
    label: 'Agressif',
    color: '#e11d48',
    allocation: '10% Obligataire / 90% Actions',
    volatility: '12.0% - 18.5%',
    desc: 'Maximisation des rendements',
  };
};

export default function RiskGauge({ risk, onRiskChange }) {
  const profile = getRiskProfile(risk);

  const [options, setOptions] = useState(buildOptions(risk, profile));

  function buildOptions(v, p) {
    return {
      type: 'radial-gauge',
      value: v,
      scale: {
        min: 0,
        max: 10,
        fills: [
          { color: '#22c55e' }, // 0-3 Conservative
          { color: '#eab308' }, // 3-7 Balanced
          { color: '#e11d48' }, // 7-10 Aggressive
        ],
        fillMode: 'discrete',
      },
      bar: { enabled: false },
      needle: {
        enabled: true,
        strokeWidth: 2,
        fill: p.color,
      },
      label: {
        enabled: true,
        fontSize: 36,
        fontWeight: 'bold',
        fontFamily: 'monospace',
        color: p.color,
        formatter: ({ value }) => `${value.toFixed(0)}`,
      },
      secondaryLabel: {
        enabled: true,
        text: '/ 10',
        fontSize: 13,
        color: '#64748b',
      },
      startAngle: -90,
      endAngle: 90,
      background: { fill: 'transparent' },
      animation: { enabled: true },
    };
  }

  useEffect(() => {
    const p = getRiskProfile(risk);
    setOptions(buildOptions(risk, p));
  }, [risk]);

  return (
    <div className="w-full flex flex-col items-center gap-4">

      {/* AG Gauge */}
      <div className="w-full" style={{ height: 220 }}>
        <AgGauge options={options} style={{ width: '100%', height: '100%' }} />
      </div>

      {/* Animated Profile Badge */}
      <AnimatePresence mode="wait">
        <motion.div
          key={profile.label}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.25 }}
          className="px-4 py-1.5 rounded-full text-xs font-black tracking-widest uppercase border backdrop-blur-sm"
          style={{
            color: profile.color,
            borderColor: profile.color + '55',
            background: profile.color + '15',
          }}
        >
          {profile.label}
        </motion.div>
      </AnimatePresence>

    </div>
  );
}
