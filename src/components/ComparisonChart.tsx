"use client";

interface SeriesPoint {
  label: string;
  valueA: number;
  valueB?: number;
}

interface ComparisonChartProps {
  data: SeriesPoint[];
  labelA: string;
  labelB?: string;
  height?: number;
}

export function ComparisonChart({
  data,
  labelA,
  labelB,
  height = 220,
}: ComparisonChartProps) {
  if (!data || data.length === 0) {
    return (
      <div
        className="w-full flex items-center justify-center border border-[#1E293B] rounded bg-[#060913] text-xs text-[#94A3B8]"
        style={{ height }}
      >
        No verified historical transactions recorded for this period yet.
      </div>
    );
  }

  const width = 640;
  const padX = 36;
  const padY = 24;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const maxVal = Math.max(
    1,
    ...data.map((d) => Math.max(d.valueA, d.valueB ?? 0))
  );

  const toX = (idx: number) =>
    data.length === 1 ? padX + innerW / 2 : padX + (idx / (data.length - 1)) * innerW;
  const toY = (val: number) => padY + innerH - (val / maxVal) * innerH;

  const pathA = data
    .map((d, i) => `${i === 0 ? "M" : "L"} ${toX(i).toFixed(1)} ${toY(d.valueA).toFixed(1)}`)
    .join(" ");

  const pathB =
    labelB && data.some((d) => typeof d.valueB === "number")
      ? data
          .map(
            (d, i) =>
              `${i === 0 ? "M" : "L"} ${toX(i).toFixed(1)} ${toY(d.valueB ?? 0).toFixed(1)}`
          )
          .join(" ")
      : null;

  return (
    <div className="w-full">
      <div className="flex items-center gap-5 mb-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#38BDF8]" />
          <span className="text-[#F8FAFC]">{labelA}</span>
        </div>
        {labelB && (
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
            <span className="text-[#F8FAFC]">{labelB}</span>
          </div>
        )}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto bg-[#060913] border border-[#1E293B] rounded"
        preserveAspectRatio="none"
      >
        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
          const y = padY + innerH * ratio;
          return (
            <line
              key={ratio}
              x1={padX}
              y1={y}
              x2={width - padX}
              y2={y}
              stroke="#1E293B"
              strokeDasharray="3 3"
              strokeWidth="1"
            />
          );
        })}

        <path d={pathA} fill="none" stroke="#38BDF8" strokeWidth="2.2" />
        {pathB && <path d={pathB} fill="none" stroke="#10B981" strokeWidth="2.2" />}

        {data.map((d, i) => (
          <circle
            key={`${d.label}-${i}`}
            cx={toX(i)}
            cy={toY(d.valueA)}
            r="3"
            fill="#38BDF8"
          />
        ))}
      </svg>
    </div>
  );
}
