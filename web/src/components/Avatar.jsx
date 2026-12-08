import { initials } from "../lib/format.js";

export default function Avatar({ name, hue = 110, size = 30 }) {
  return (
    <span
      className="avatar"
      style={{ "--hue": hue, width: size, height: size, fontSize: Math.round(size * 0.4) }}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}
