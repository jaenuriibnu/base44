export default function VitalityBar({ percent, tone, size = "sm" }) {
  return (
    <div
      className={`vitality vitality-${size}`}
      role="img"
      aria-label={`Kekuatan ide ${Math.round(percent)} persen`}
    >
      <div
        className={`vitality-fill ${tone}`}
        style={{ width: `${Math.max(3, Math.min(100, percent))}%` }}
      />
    </div>
  );
}
