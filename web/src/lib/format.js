export function initials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
}

export function hoursText(hours) {
  if (!Number.isFinite(hours) || hours <= 0.01) return "habis";
  if (hours < 1) return `${Math.max(1, Math.round(hours * 60))} mnt`;

  const whole = Math.floor(hours);
  const minutes = Math.round((hours - whole) * 60);
  if (minutes === 60) return `${whole + 1} jam`;
  return minutes ? `${whole} jam ${minutes} mnt` : `${whole} jam`;
}

export function ago(timestamp) {
  if (!timestamp) return "";
  const minutes = Math.round((Date.now() - timestamp) / 60000);
  if (minutes < 1) return "baru saja";
  if (minutes < 60) return `${minutes} menit lalu`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days} hari lalu`;
  return new Date(timestamp).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function dateText(timestamp) {
  if (!timestamp) return "–";
  return new Date(timestamp).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function toneFor(percent) {
  if (percent > 55) return "fresh";
  if (percent > 22) return "wilting";
  return "critical";
}

export function toneLabel(percent) {
  if (percent > 55) return "segar";
  if (percent > 22) return "mulai layu";
  return "sekarat";
}
