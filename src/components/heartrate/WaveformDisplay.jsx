export default function WaveformDisplay({ waveform = [], color = "#0EA5E9", height = 120 }) {
  const width = 320;
  const midY = height / 2;
  const amplitude = height / 2 - 8;

  const points =
    waveform.length > 1
      ? waveform
          .map((v, i) => {
            const x = (i / (waveform.length - 1)) * width;
            const y = midY - v * amplitude;
            return `${x.toFixed(1)},${y.toFixed(1)}`;
          })
          .join(" ")
      : "";

  return (
    <div className="w-full bg-slate-900 rounded-2xl overflow-hidden relative" style={{ height }}>
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="w-full h-full">
        <line x1="0" y1={midY} x2={width} y2={midY} stroke="#1E293B" strokeWidth="1" />
        {points && (
          <polyline
            points={points}
            fill="none"
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {points && waveform.length > 0 && (
          <circle
            cx={width}
            cy={midY - waveform[waveform.length - 1] * amplitude}
            r="3"
            fill={color}
          />
        )}
      </svg>
      {waveform.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center">
          <p className="text-xs text-slate-500 font-medium">Waiting for signal…</p>
        </div>
      )}
    </div>
  );
}
