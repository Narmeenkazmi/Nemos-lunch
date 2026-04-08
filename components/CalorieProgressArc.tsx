"use client";

export function CalorieProgressArc({
  current,
  goal,
}: {
  current: number;
  goal: number;
}) {
  const g = goal > 0 ? goal : 2000;
  const pct = Math.min(1, g > 0 ? current / g : 0);
  const r = 52;
  const arcLen = Math.PI * r;
  const offset = arcLen * (1 - pct);

  return (
    <div className="flex justify-center">
      <svg width="140" height="80" viewBox="0 0 140 80" className="text-[var(--pink-400)]">
        <path
          d="M 18 70 A 52 52 0 0 1 122 70"
          fill="none"
          stroke="var(--pink-100)"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M 18 70 A 52 52 0 0 1 122 70"
          fill="none"
          stroke="currentColor"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={arcLen}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.8s ease-out" }}
        />
      </svg>
    </div>
  );
}
