// components/reviews/Avatar.jsx
// Shows the reviewer's Google photo, or coloured initials when there is no photo.

const COLORS = ["bg-blue-500", "bg-indigo-500", "bg-sky-500", "bg-violet-500", "bg-cyan-600", "bg-emerald-500"];

const initialsOf = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("") || "?";

const colorOf = (name = "") => COLORS[[...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % COLORS.length];

export default function Avatar({ name, picture, className = "h-8 w-8 text-[11px]" }) {
  const base = `grid shrink-0 place-items-center overflow-hidden rounded-full font-semibold text-white ${className}`;

  if (picture) {
    return (
      <span className={`${base} bg-slate-200`}>
        {/* plain <img> + no-referrer: Google photos can fail to load otherwise */}
        <img src={picture} alt={name} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
      </span>
    );
  }

  return <span className={`${base} ${colorOf(name)}`}>{initialsOf(name)}</span>;
}