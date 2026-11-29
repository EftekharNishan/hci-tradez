import React, { useMemo, useRef, useState } from 'react';
import { CandlestickChart as CandleIcon, LineChart as LineIcon } from 'lucide-react';
import { formatInstrumentPrice, generateCandles, getBidAsk } from '../data/markets';
import type { MarketInstrument, Timeframe } from '../types';

const TIMEFRAMES: Timeframe[] = ['15m', '1H', '4H', '1D', '1W'];

interface MarketChartProps {
  instrument: MarketInstrument;
}

export const MarketChart: React.FC<MarketChartProps> = ({ instrument }) => {
  const [timeframe, setTimeframe] = useState<Timeframe>('1H');
  const [chartMode, setChartMode] = useState<'candles' | 'line'>('candles');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [hasInteracted, setHasInteracted] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const candles = useMemo(() => generateCandles(instrument, timeframe), [instrument, timeframe]);
  const { bid, ask, spread } = useMemo(() => getBidAsk(instrument), [instrument]);

  const width = 344;
  const height = 186;
  const padLeft = 6;
  const padRight = 56;
  const padTop = 12;
  const padBottom = 22;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const { minVal, maxVal } = useMemo(() => {
    let lo = Infinity;
    let hi = -Infinity;
    for (const c of candles) {
      if (c.low < lo) lo = c.low;
      if (c.high > hi) hi = c.high;
    }
    const margin = (hi - lo) * 0.08 || instrument.price * 0.005;
    return { minVal: lo - margin, maxVal: hi + margin };
  }, [candles, instrument.price]);

  const range = maxVal - minVal || 1;
  const yFor = (val: number) => padTop + ((maxVal - val) / range) * plotH;
  const xStep = plotW / candles.length;
  const xCenter = (idx: number) => padLeft + idx * xStep + xStep / 2;

  const handlePointer = (clientX: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    if (!hasInteracted) setHasInteracted(true);
    const rect = svg.getBoundingClientRect();
    const relX = ((clientX - rect.left) / rect.width) * width;
    const rawIdx = Math.floor((relX - padLeft) / xStep);
    const clamped = Math.max(0, Math.min(candles.length - 1, rawIdx));
    setHoverIdx(clamped);
  };

  const inspected = hoverIdx !== null ? candles[hoverIdx] : candles[candles.length - 1];
  const inspectedUp = inspected.close >= inspected.open;

  const linePath = useMemo(() => {
    return candles
      .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${xCenter(idx).toFixed(1)} ${yFor(c.close).toFixed(1)}`)
      .join(' ');
  }, [candles, minVal, maxVal]);

  const areaPath = useMemo(() => {
    const firstX = xCenter(0).toFixed(1);
    const lastX = xCenter(candles.length - 1).toFixed(1);
    const bottomY = (padTop + plotH).toFixed(1);
    return `${linePath} L ${lastX} ${bottomY} L ${firstX} ${bottomY} Z`;
  }, [linePath, candles.length]);

  const yTicks = [maxVal - range * 0.1, minVal + range * 0.5, minVal + range * 0.1];
  const currentY = yFor(instrument.price);

  return (
    <div
      className="rounded-2xl p-3"
      style={{
        backgroundColor: 'var(--bg-card)',
        border: '1px solid var(--border-card)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      {/* OHLC Inspection HUD */}
      <div className="flex items-center justify-between gap-2 mb-2 text-[11px] tabular-nums">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-semibold" style={{ color: 'var(--ink-muted)' }}>
            {hoverIdx !== null ? inspected.time : 'Latest'}
          </span>
          <span style={{ color: 'var(--ink-secondary)' }}>
            O <strong style={{ color: 'var(--ink-primary)' }}>{formatInstrumentPrice(inspected.open, instrument)}</strong>
          </span>
          <span style={{ color: 'var(--ink-secondary)' }}>
            H <strong style={{ color: 'var(--ink-primary)' }}>{formatInstrumentPrice(inspected.high, instrument)}</strong>
          </span>
          <span style={{ color: 'var(--ink-secondary)' }}>
            L <strong style={{ color: 'var(--ink-primary)' }}>{formatInstrumentPrice(inspected.low, instrument)}</strong>
          </span>
          <span style={{ color: 'var(--ink-secondary)' }}>
            C{' '}
            <strong style={{ color: inspectedUp ? 'var(--accent-buy)' : 'var(--accent-sell)' }}>
              {formatInstrumentPrice(inspected.close, instrument)}
            </strong>
          </span>
        </div>
        {!hasInteracted && (
          <span className="text-[10px] shrink-0" style={{ color: 'var(--ink-muted)' }}>
            Drag to inspect
          </span>
        )}
      </div>

      {/* Interactive SVG Chart */}
      <div className="w-full touch-none select-none">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block cursor-crosshair"
          onPointerDown={(e) => handlePointer(e.clientX)}
          onPointerMove={(e) => handlePointer(e.clientX)}
          onPointerLeave={() => setHoverIdx(null)}
          role="img"
          aria-label={`${instrument.symbol} ${timeframe} ${chartMode} price chart`}
        >
          <defs>
            <linearGradient id="ttLineFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent-buy)" stopOpacity="0.22" />
              <stop offset="100%" stopColor="var(--accent-buy)" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {yTicks.map((tickVal, idx) => {
            const y = yFor(tickVal);
            return (
              <g key={idx}>
                <line
                  x1={padLeft}
                  x2={padLeft + plotW}
                  y1={y}
                  y2={y}
                  stroke="var(--chart-grid)"
                  strokeWidth="1"
                />
                <text
                  x={width - 2}
                  y={y + 3}
                  textAnchor="end"
                  fontSize="9"
                  fill="var(--ink-muted)"
                  className="tabular-nums"
                >
                  {formatInstrumentPrice(tickVal, instrument)}
                </text>
              </g>
            );
          })}

          <line
            x1={padLeft}
            x2={padLeft + plotW}
            y1={currentY}
            y2={currentY}
            stroke="var(--brand-primary)"
            strokeWidth="1"
            strokeDasharray="3 3"
            opacity="0.7"
          />

          {chartMode === 'line' ? (
            <g>
              <path d={areaPath} fill="url(#ttLineFill)" />
              <path
                d={linePath}
                fill="none"
                stroke="var(--accent-buy)"
                strokeWidth="2"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </g>
          ) : (
            <g>
              {candles.map((c, idx) => {
                const cx = xCenter(idx);
                const up = c.close >= c.open;
                const color = up ? 'var(--accent-buy)' : 'var(--accent-sell)';
                const bodyTop = yFor(Math.max(c.open, c.close));
                const bodyBottom = yFor(Math.min(c.open, c.close));
                const bodyH = Math.max(2, bodyBottom - bodyTop);
                const bodyW = Math.max(4, xStep * 0.58);
                return (
                  <g key={idx} opacity={hoverIdx === null || hoverIdx === idx ? 1 : 0.72}>
                    <line
                      x1={cx}
                      x2={cx}
                      y1={yFor(c.high)}
                      y2={yFor(c.low)}
                      stroke={color}
                      strokeWidth="1.25"
                    />
                    <rect
                      x={cx - bodyW / 2}
                      y={bodyTop}
                      width={bodyW}
                      height={bodyH}
                      rx="1"
                      fill={color}
                    />
                  </g>
                );
              })}
            </g>
          )}

          {hoverIdx !== null && (
            <g>
              <line
                x1={xCenter(hoverIdx)}
                x2={xCenter(hoverIdx)}
                y1={padTop}
                y2={padTop + plotH}
                stroke="var(--ink-muted)"
                strokeWidth="1"
                strokeDasharray="2 2"
              />
              <circle
                cx={xCenter(hoverIdx)}
                cy={yFor(candles[hoverIdx].close)}
                r="3.5"
                fill="var(--brand-primary)"
                stroke="var(--bg-card)"
                strokeWidth="1.5"
              />
            </g>
          )}

          {[0, Math.floor(candles.length / 2), candles.length - 1].map((idx) => (
            <text
              key={idx}
              x={xCenter(idx)}
              y={height - 5}
              textAnchor={idx === 0 ? 'start' : idx === candles.length - 1 ? 'end' : 'middle'}
              fontSize="9"
              fill="var(--ink-muted)"
            >
              {candles[idx].time}
            </text>
          ))}
        </svg>
      </div>

      {/* Controls: Timeframe pills + Candle/Line switcher */}
      <div className="flex items-center justify-between gap-2 mt-2 pt-2" style={{ borderTop: '1px solid var(--border-card)' }}>
        <div className="flex items-center gap-1" role="tablist" aria-label="Chart timeframe">
          {TIMEFRAMES.map((tf) => {
            const active = timeframe === tf;
            return (
              <button
                key={tf}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTimeframe(tf)}
                className="min-h-[36px] px-2.5 rounded-lg text-[11.5px] font-semibold cursor-pointer transition-colors"
                style={{
                  backgroundColor: active ? 'var(--brand-primary)' : 'var(--bg-subtle)',
                  color: active ? 'var(--brand-on-primary)' : 'var(--ink-secondary)',
                }}
              >
                {tf}
              </button>
            );
          })}
        </div>

        <div
          className="inline-flex rounded-lg p-0.5"
          style={{ backgroundColor: 'var(--bg-subtle)', border: '1px solid var(--border-card)' }}
        >
          <button
            type="button"
            onClick={() => setChartMode('candles')}
            aria-label="Candlestick chart"
            className="w-9 h-8 rounded-md inline-flex items-center justify-center cursor-pointer"
            style={{
              backgroundColor: chartMode === 'candles' ? 'var(--bg-card)' : 'transparent',
              color: chartMode === 'candles' ? 'var(--brand-primary)' : 'var(--ink-muted)',
            }}
          >
            <CandleIcon size={15} />
          </button>
          <button
            type="button"
            onClick={() => setChartMode('line')}
            aria-label="Line chart"
            className="w-9 h-8 rounded-md inline-flex items-center justify-center cursor-pointer"
            style={{
              backgroundColor: chartMode === 'line' ? 'var(--bg-card)' : 'transparent',
              color: chartMode === 'line' ? 'var(--brand-primary)' : 'var(--ink-muted)',
            }}
          >
            <LineIcon size={15} />
          </button>
        </div>
      </div>

      {/* Bid / Spread / Ask Bar */}
      <div
        className="mt-2.5 grid grid-cols-3 gap-1.5 rounded-xl px-2.5 py-2 text-center tabular-nums"
        style={{ backgroundColor: 'var(--bg-subtle)' }}
      >
        <div>
          <div className="text-[10px] font-medium uppercase" style={{ color: 'var(--ink-muted)' }}>
            Sell (Bid)
          </div>
          <div className="font-display font-bold text-[12px]" style={{ color: 'var(--accent-sell)' }}>
            {formatInstrumentPrice(bid, instrument)}
          </div>
        </div>
        <div style={{ borderLeft: '1px solid var(--border-card)', borderRight: '1px solid var(--border-card)' }}>
          <div className="text-[10px] font-medium uppercase" style={{ color: 'var(--ink-muted)' }}>
            Spread
          </div>
          <div className="font-display font-bold text-[12px]" style={{ color: 'var(--ink-primary)' }}>
            {formatInstrumentPrice(spread, instrument)}
          </div>
        </div>
        <div>
          <div className="text-[10px] font-medium uppercase" style={{ color: 'var(--ink-muted)' }}>
            Buy (Ask)
          </div>
          <div className="font-display font-bold text-[12px]" style={{ color: 'var(--accent-buy)' }}>
            {formatInstrumentPrice(ask, instrument)}
          </div>
        </div>
      </div>

      {/* 24h Market Stats Strip (IMP-06) */}
      <div
        className="mt-2 grid grid-cols-3 gap-1.5 px-1 text-center tabular-nums"
      >
        <div>
          <div className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>
            24h High
          </div>
          <div className="text-[11.5px] font-semibold" style={{ color: 'var(--ink-primary)' }}>
            {formatInstrumentPrice(instrument.high24h, instrument)}
          </div>
        </div>
        <div>
          <div className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>
            24h Low
          </div>
          <div className="text-[11.5px] font-semibold" style={{ color: 'var(--ink-primary)' }}>
            {formatInstrumentPrice(instrument.low24h, instrument)}
          </div>
        </div>
        <div>
          <div className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>
            24h Volume
          </div>
          <div className="text-[11.5px] font-semibold" style={{ color: 'var(--ink-primary)' }}>
            {instrument.volume24h}
          </div>
        </div>
      </div>
    </div>
  );
};
