"use client";

import React, { useEffect, useRef, useCallback, useState } from "react";
import { cn } from "../lib/utils";
import API from "../api";

const COLORS = {
  gain:    "#10b981", // emerald
  gainDim: "rgba(16, 185, 129, ",
  loss:    "#ef4444", // red
  lossDim: "rgba(239, 68,  68,  ",
  grid:    "rgba(16, 185, 129, 0.05)",
  accent:  "rgba(245, 158, 11,  ", // amber/gold
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const rnd   = (min, max) => min + Math.random() * (max - min);
const pick  = (arr) => arr[Math.floor(Math.random() * arr.length)];

function makeChartLine(w, h, index) {
  const isGain = index % 2 === 0;
  return {
    yBase:     h * rnd(0.15, 0.85),
    amplitude: rnd(20, 55),
    freq:      rnd(0.006, 0.018),
    freq2:     rnd(0.025, 0.05),
    speed:     rnd(0.012, 0.028),
    phase:     rnd(0, Math.PI * 2),
    color:     isGain
      ? `${COLORS.gainDim}${rnd(0.25, 0.45)})`
      : `${COLORS.lossDim}${rnd(0.20, 0.35)})`,
    lineWidth: rnd(1, 2),
    glow:      isGain ? COLORS.gain : COLORS.loss,
  };
}

function makeCandlestick(w, h, randomY = false) {
  const isGain = Math.random() > 0.42;
  const bodyH  = rnd(8, 28);
  const bodyW  = rnd(5, 12);
  const wickT  = rnd(4, 14);
  const wickB  = rnd(4, 14);
  return {
    x:      rnd(0, w),
    y:      randomY ? rnd(-50, h + 50) : h + rnd(20, 60),
    bodyH, bodyW, wickT, wickB,
    isGain,
    speed:  rnd(0.25, 1.0),
    drift:  rnd(-0.25, 0.25),
    scale:  rnd(0.7, 1.6),
    opacity: rnd(0.25, 0.65),
    spin:   rnd(-0.3, 0.3),
    angle:  0,
  };
}

function makeTicker(w, h, symbols, randomY = false) {
  const symbol   = pick(symbols);
  const pct      = rnd(-8, 8);
  const isGain   = pct >= 0;
  const price    = rnd(10, 5000).toFixed(2);
  return {
    x:      rnd(0, w - 120),
    y:      randomY ? rnd(-20, h + 20) : h + rnd(10, 50),
    symbol,
    label:  `${symbol}  ${isGain ? "▲" : "▼"} ${Math.abs(pct).toFixed(2)}%`,
    price:  `${price} DH `,
    isGain,
    speed:  rnd(0.18, 0.7),
    drift:  rnd(-0.15, 0.15),
    opacity: 0,
    targetOpacity: rnd(0.18, 0.42),
    fontSize: rnd(9, 13),
  };
}

function makeSpark(w, h) {
  // A tiny sparkline segment that flies across
  const segCount = Math.floor(rnd(6, 14));
  const y0 = rnd(h * 0.05, h * 0.95);
  const isGain = Math.random() > 0.4;
  const points = Array.from({ length: segCount }, (_, i) => ({
    x: (i / (segCount - 1)) * rnd(50, 130),
    y: y0 + rnd(-20, 20),
  }));
  return {
    x:       rnd(-130, w),
    y:       0,
    points,
    isGain,
    speed:   rnd(0.4, 1.2),
    opacity: rnd(0.15, 0.35),
    done:    false,
  };
}

// ─── Component ────────────────────────────────────────────────────────────────
const AnimatedBubbleParticles = ({
  className,
  height      = "100vh",
  width       = "100vw",
  zIndex      = 1,
  pauseOnBlur = true,
  children,
  // Legacy props accepted but unused (for backward-compat with Hero.jsx)
  backgroundColor,
  particleColor,
  particleSize,
  spawnInterval,
  enableGooEffect,
  blurStrength,
  friction,
  scaleRange,
}) => {
  const containerRef = useRef(null);
  const canvasRef    = useRef(null);
  const animRef      = useRef(null);
  const pausedRef    = useRef(false);
  const tickRef      = useRef(0);
  const [nomfonds, setNomfonds] = useState([]);

  const stateRef = useRef({
    chartLines:   [],
    candlesticks: [],
    tickers:      [],
    sparks:       [],
    w: 0,
    h: 0,
  });

  // Fetch fonds names
  useEffect(() => {
    const fetchFonds = async () => {
      try {
        const res = await API.get('/funds/fonds');
        const names = res.data.map(f => f.identite?.nom || "N/A");
        setNomfonds(names);
      } catch (err) {
        console.error('Error fetching fonds:', err);
        setNomfonds([]);
      }
    };
    fetchFonds();
  }, []);

  // Fallback if API empty
  const TICKER_SYMBOLS = nomfonds.length > 0 ? nomfonds : [
    "CFG MARCHÉ MONÉTAIRE",
    "ATTIJARI MONÉTAIRE",
    "CDG CAPITAL TRÉSOR",
    "BMCE CAPITAL OBLIG",
    "WAFA OBLIGATIONS",
    "ATTIJARI OBLIGATAIRE",
    "CFG PERFORMANCE",
    "WAFA ACTIONS",
    "ATTIJARI ACTIONS",
    "CDG CAPITAL ACTIONS",
    "BMCE CAPITAL ACTIONS",
    "CFG DIVERSIFIÉ",
    "WAFA DIVERSIFIÉ",
    "ATTIJARI DIVERSIFIÉ",
    "CDG CAPITAL DIVERSIFIÉ",
    "BMCE CAPITAL DIVERSIFIÉ",
    "CFG CROISSANCE",
    "WAFA CROISSANCE",
    "ATTIJARI CROISSANCE",
    "CDG CAPITAL CROISSANCE",
  ];

  // ── init ──────────────────────────────────────────────────────────────────
  const init = useCallback((w, h) => {
    const s = stateRef.current;
    s.w = w;
    s.h = h;
    s.chartLines   = Array.from({ length: 7 },  (_, i) => makeChartLine(w, h, i));
    s.candlesticks = Array.from({ length: 28 },  () => makeCandlestick(w, h, true));
    s.tickers      = Array.from({ length: 18 },  () => makeTicker(w, h, TICKER_SYMBOLS, true));
    s.sparks       = Array.from({ length: 6  },  () => makeSpark(w, h));
  }, [TICKER_SYMBOLS]);

  // ── draw ──────────────────────────────────────────────────────────────────
  const draw = useCallback((ctx) => {
    const s   = stateRef.current;
    const { w, h } = s;
    const t   = tickRef.current;

    ctx.clearRect(0, 0, w, h);

    /* ─ Grid ─ */
    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth   = 1;
    const gSize = 55;
    for (let x = 0; x < w + gSize; x += gSize) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 0; y < h + gSize; y += gSize) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    /* ─ Chart lines ─ */
    s.chartLines.forEach((line) => {
      ctx.save();
      ctx.shadowColor = line.glow;
      ctx.shadowBlur  = 8;
      ctx.strokeStyle = line.color;
      ctx.lineWidth   = line.lineWidth;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 2) {
        const y =
          line.yBase +
          Math.sin(x * line.freq + line.phase + t * line.speed) * line.amplitude +
          Math.sin(x * line.freq2 + t * line.speed * 1.4)       * (line.amplitude * 0.35);
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    });

    /* ─ Sparklines ─ */
    s.sparks = s.sparks.map((sp) => {
      sp.x += sp.speed;
      const color = sp.isGain
        ? `${COLORS.gainDim}${sp.opacity})`
        : `${COLORS.lossDim}${sp.opacity})`;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth   = 1.2;
      ctx.translate(sp.x, 0);
      ctx.beginPath();
      sp.points.forEach((p, i) => {
        i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();
      ctx.restore();
      if (sp.x > w + 150) return makeSpark(w, h);
      return sp;
    });

    /* ─ Candlesticks ─ */
    s.candlesticks = s.candlesticks.map((c) => {
      c.y    -= c.speed;
      c.x    += c.drift;
      c.angle += c.spin * 0.02;

      const color = c.isGain
        ? `${COLORS.gainDim}${c.opacity})`
        : `${COLORS.lossDim}${c.opacity})`;

      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.angle);
      ctx.scale(c.scale, c.scale);

      // Upper wick
      ctx.strokeStyle = color;
      ctx.lineWidth   = 1;
      ctx.beginPath();
      ctx.moveTo(0, -(c.bodyH / 2) - c.wickT);
      ctx.lineTo(0, -(c.bodyH / 2));
      ctx.stroke();

      // Body
      ctx.shadowColor = c.isGain ? COLORS.gain : COLORS.loss;
      ctx.shadowBlur  = 6;
      ctx.fillStyle   = color;
      ctx.fillRect(-c.bodyW / 2, -c.bodyH / 2, c.bodyW, c.bodyH);

      // Lower wick
      ctx.shadowBlur  = 0;
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, c.bodyH / 2);
      ctx.lineTo(0, c.bodyH / 2 + c.wickB);
      ctx.stroke();

      ctx.restore();

      if (c.y < -60) return makeCandlestick(w, h, false);
      return c;
    });

    /* ─ Tickers ─ */
    s.tickers = s.tickers.map((tk) => {
      tk.y += -tk.speed;
      tk.x += tk.drift;
      tk.opacity = Math.min(tk.opacity + 0.008, tk.targetOpacity);

      ctx.save();
      ctx.globalAlpha = tk.opacity;
      ctx.font        = `600 ${tk.fontSize}px 'Courier New', monospace`;
      ctx.fillStyle   = tk.isGain ? COLORS.gain : COLORS.loss;
      ctx.fillText(tk.label, tk.x, tk.y);

      // Price in muted gold
      ctx.globalAlpha = tk.opacity * 0.7;
      ctx.font        = `${tk.fontSize - 1}px 'Courier New', monospace`;
      ctx.fillStyle   = `${COLORS.accent}0.85)`;
      ctx.fillText(tk.price, tk.x, tk.y + tk.fontSize + 2);
      ctx.restore();

      if (tk.y < -40) return makeTicker(w, h, TICKER_SYMBOLS, false);
      return tk;
    });

    /* ─ Horizontal scan-line pulse every 3 s ─ */
    const scanY = ((t * 0.5) % (h + 40)) - 20;
    const scanGrad = ctx.createLinearGradient(0, scanY - 15, 0, scanY + 15);
    scanGrad.addColorStop(0,   "rgba(16, 185, 129, 0)");
    scanGrad.addColorStop(0.5, "rgba(16, 185, 129, 0.04)");
    scanGrad.addColorStop(1,   "rgba(16, 185, 129, 0)");
    ctx.fillStyle = scanGrad;
    ctx.fillRect(0, scanY - 15, w, 30);

    tickRef.current++;
  }, []);

  // ── Animation loop ─────────────────────────────────────────────────────────
  useEffect(() => {
    const canvas    = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");

    const resize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      canvas.width  = w;
      canvas.height = h;
      init(w, h);
    };

    resize();
    window.addEventListener("resize", resize);

    const loop = () => {
      if (!pausedRef.current) draw(ctx);
      animRef.current = requestAnimationFrame(loop);
    };
    animRef.current = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener("resize", resize);
    };
  }, [draw, init]);

  // ── Pause on blur ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (!pauseOnBlur) return;
    const onBlur  = () => { pausedRef.current = true;  };
    const onFocus = () => { pausedRef.current = false; };
    window.addEventListener("blur",  onBlur);
    window.addEventListener("focus", onFocus);
    return () => {
      window.removeEventListener("blur",  onBlur);
      window.removeEventListener("focus", onFocus);
    };
  }, [pauseOnBlur]);

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div
      ref={containerRef}
      className={cn("relative overflow-hidden", className)}
      style={{ width, height, zIndex }}
    >
      {/* Canvas layer */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{ zIndex: 0 }}
      />

      {/* Content layer */}
      <div className="absolute inset-0 flex items-center justify-center z-10 w-full h-full">
        {children}
      </div>
    </div>
  );
};

export { AnimatedBubbleParticles };
export default AnimatedBubbleParticles;