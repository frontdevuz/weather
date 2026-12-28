import { useMemo } from 'react';
import styled from 'styled-components';

const ChartWrap = styled.div`
  width: 100%;
  overflow-x: auto;
`;

export function SimpleLineChart({
  data = [],
  valueKey = 'value',
  secondaryKey = null,
  labelKey = 'label',
  color = '#38bdf8',
  secondaryColor = '#a855f7',
  unit = '',
  height = 175,
}) {
  const { points, secondaryPoints, minVal, maxVal, labels } = useMemo(() => {
    const valid = data.filter((d) => d[valueKey] !== null && d[valueKey] !== undefined);
    if (valid.length < 2) {
      return { points: '', secondaryPoints: '', minVal: 0, maxVal: 0, labels: [] };
    }

    const vals = data.map((d) => Number(d[valueKey] ?? 0));
    const secVals = secondaryKey ? data.map((d) => Number(d[secondaryKey] ?? 0)) : [];
    const allVals = [...vals, ...secVals];
    const min = Math.min(...allVals);
    const max = Math.max(...allVals);
    const span = max - min || 1;

    const w = 640;
    const h = height - 30;
    const padX = 16;
    const padY = 14;

    const toCoord = (arr) =>
      arr
        .map((v, i) => {
          const x = padX + (i / Math.max(1, arr.length - 1)) * (w - padX * 2);
          const y = padY + (1 - (v - min) / span) * (h - padY * 2);
          return `${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(' ');

    const step = Math.max(1, Math.floor(data.length / 6));
    const xLabels = data
      .map((d, i) => ({ label: d[labelKey], idx: i }))
      .filter((_, i) => i % step === 0 || i === data.length - 1);

    return {
      points: toCoord(vals),
      secondaryPoints: secondaryKey ? toCoord(secVals) : '',
      minVal: min,
      maxVal: max,
      labels: xLabels,
    };
  }, [data, valueKey, secondaryKey, labelKey, height]);

  if (!points) return null;

  return (
    <ChartWrap>
      <svg
        viewBox={`0 0 640 ${height}`}
        style={{ width: '100%', minWidth: 320, height: 'auto', display: 'block' }}
        role="img"
        aria-label="Time series chart"
      >
        <line x1="16" y1={height - 30} x2="624" y2={height - 30} stroke="rgba(148,163,184,0.25)" />
        <polyline
          fill="none"
          stroke={color}
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points}
        />
        {secondaryPoints && (
          <polyline
            fill="none"
            stroke={secondaryColor}
            strokeWidth="2.2"
            strokeDasharray="5 4"
            strokeLinecap="round"
            points={secondaryPoints}
          />
        )}
        <text x="16" y="13" fill="currentColor" fontSize="11" opacity="0.65">
          {`${maxVal.toFixed(1)}${unit}`}
        </text>
        <text x="16" y={height - 34} fill="currentColor" fontSize="11" opacity="0.65">
          {`${minVal.toFixed(1)}${unit}`}
        </text>
        {labels.map((item) => {
          const x = 16 + (item.idx / Math.max(1, data.length - 1)) * (640 - 32);
          return (
            <text
              key={item.idx}
              x={x}
              y={height - 10}
              textAnchor="middle"
              fill="currentColor"
              fontSize="10"
              opacity="0.65"
            >
              {item.label}
            </text>
          );
        })}
      </svg>
    </ChartWrap>
  );
}
