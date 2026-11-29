"use client";
// components/NetworkBulb.jsx
// Animated 3D lightbulb + idea network. Pure canvas, no extra packages.
// Fills its parent, so give the parent a height (see Hero.jsx).
// Interaction: hover a node, click the bulb, drag to rotate.

import { useEffect, useRef } from "react";

const NODES = [
  ["AI", "Models that learn"],
  ["Data", "Everything in one place"],
  ["Users", "The people you serve"],
  ["Cloud", "Access from anywhere"],
  ["Sync", "Real-time updates"],
  ["API", "Connects your apps"],
  ["Code", "Turns ideas into product"],
  ["Growth", "Numbers going up"],
  ["Secure", "Data kept safe"],
  ["Team", "Work together"],
  ["Learn", "Always improving"],
  ["Design", "Looks as good as it works"],
  ["Mobile", "Your product in a pocket"],
  ["Alerts", "Know the moment it matters"],
];

// Colours taken from the hero design (Tailwind blue-600 = #155dfc family)
const C = {
  glowA: 0.22, gc: "255,200,90",
  glassA: "rgba(253,253,255,.96)", glassB: "rgba(168,208,255,.55)",
  dot: "21,93,252", ring: "rgba(21,93,252,.55)",
  nodeFill: "rgba(253,253,255,.97)", s1: "rgba(21,93,252,.9)", s2: "rgba(81,162,255,.95)",
  glyph: "#155dfc", label: "#314158", link: "21,93,252", pkHex: "#155dfc",
  cap1: "#90a1b9", cap2: "#cad5e2",
};

export default function NetworkBulb({ className = "" }) {
  const canvasRef = useRef(null);
  const tipRef = useRef(null);

  useEffect(() => {
    const cv = canvasRef.current;
    const tip = tipRef.current;
    const ctx = cv.getContext("2d");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const TAU = Math.PI * 2, F = 6, sin = Math.sin, cos = Math.cos;

    let W = 0, H = 0, cx = 0, cy = 0, R = 0;
    let t = 0, t0 = reduce ? -10 : 0, yaw = 0, pit = 0.25, boost = 0, spawn = 0;
    let raf = 0, hover = -1, packets = [], ripples = [];
    const auto = !reduce;
    const mouse = { x: 0, y: 0, tx: 0, ty: 0, px: -999, py: -999, down: false, lx: 0, ly: 0, moved: 0 };

    function resize() {
      const r = cv.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx = W / 2; cy = H * 0.5; R = Math.min(W * 0.15, H * 0.2);
    }
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    resize();

    const nodes = NODES.map(([label, desc], i) => {
      const u = Math.random() * TAU, v = Math.acos(2 * Math.random() - 1), d = 1.6 + Math.random();
      return { p: [d * sin(v) * cos(u), d * cos(v) * 0.65, d * sin(v) * sin(u)], type: i % 4, label, desc, ph: Math.random() * 6, hot: 0 };
    });
    const links = [];
    nodes.forEach((a, i) => nodes.forEach((b, j) => {
      if (j > i && Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1], a.p[2] - b.p[2]) < 2.1) links.push([i, j]);
    }));
    const dots = Array.from({ length: 230 }, (_, i) => {
      const y = 1 - (2 * (i + 0.5)) / 230, r = Math.sqrt(1 - y * y), a = i * 2.39996;
      return [r * cos(a), y, r * sin(a)];
    });
    const dust = Array.from({ length: 50 }, () => ({ x: Math.random(), y: Math.random(), z: Math.random(), s: 0.01 + Math.random() * 0.03, ph: Math.random() * 6 }));

    const rot = (p, yw, pt) => {
      const x = p[0] * cos(yw) + p[2] * sin(yw), z = -p[0] * sin(yw) + p[2] * cos(yw);
      return [x, p[1] * cos(pt) - z * sin(pt), p[1] * sin(pt) + z * cos(pt)];
    };
    const proj = (p) => { const s = F / (F + p[2]); return { x: cx + p[0] * R * s, y: cy + p[1] * R * s, s, z: p[2] }; };
    const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : 1 - Math.pow(1 - x, 3));

    function glyph(type, x, y, s) {
      ctx.strokeStyle = ctx.fillStyle = C.glyph; ctx.lineWidth = 1.6; ctx.beginPath();
      if (type === 0) {
        ctx.arc(x, y - s * 0.25, s * 0.22, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.arc(x, y + s * 0.55, s * 0.45, Math.PI, 0); ctx.fill();
      } else if (type === 1) {
        for (let k = 1; k <= 3; k++) { ctx.beginPath(); ctx.arc(x, y + s * 0.35, s * 0.22 * k, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke(); }
        ctx.beginPath(); ctx.arc(x, y + s * 0.35, 1.8, 0, 7); ctx.fill();
      } else if (type === 2) {
        ctx.strokeRect(x - s * 0.45, y - s * 0.35, s * 0.9, s * 0.6);
        ctx.moveTo(x - s * 0.25, y + s * 0.5); ctx.lineTo(x + s * 0.25, y + s * 0.5); ctx.stroke();
      } else {
        ctx.arc(x, y, s * 0.3, 0, 7); ctx.stroke();
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3;
          ctx.beginPath(); ctx.moveTo(x + cos(a) * s * 0.3, y + sin(a) * s * 0.3); ctx.lineTo(x + cos(a) * s * 0.5, y + sin(a) * s * 0.5); ctx.stroke();
        }
      }
    }

    function drawBulb(ign, glow, Y, Pt) {
      let g = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 2.8);
      g.addColorStop(0, `rgba(${C.gc},${C.glowA * glow})`);
      g.addColorStop(0.4, `rgba(${C.link},${0.14 * ign})`);
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g; ctx.fillRect(cx - R * 3, cy - R * 3, R * 6, R * 6);
      for (let k = 0; k < 10; k++) {
        const a = (k * TAU) / 10 + t * 0.08, L = R * (2.2 + 0.6 * sin(t * 0.7 + k)), w = 0.09;
        g = ctx.createLinearGradient(cx, cy, cx + cos(a) * L, cy + sin(a) * L);
        g.addColorStop(0, `rgba(${C.link},${0.1 * glow})`); g.addColorStop(1, `rgba(${C.link},0)`);
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(cx, cy);
        ctx.lineTo(cx + cos(a - w) * L, cy + sin(a - w) * L); ctx.lineTo(cx + cos(a + w) * L, cy + sin(a + w) * L); ctx.fill();
      }
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip();
      g = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.1, cx, cy, R);
      g.addColorStop(0, C.glassA); g.addColorStop(1, C.glassB);
      ctx.fillStyle = g; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
      const gy = Y * 1.4 + t * 0.3;
      dots.forEach((d) => {
        const q = proj(rot(d, gy, Pt * 0.6));
        const a = (0.18 + 0.6 * (1 - (q.z + 1) / 2)) * ign * 0.75;
        ctx.fillStyle = `rgba(${C.dot},${a})`; ctx.beginPath(); ctx.arc(q.x, q.y, 1.1 * q.s + 0.4, 0, TAU); ctx.fill();
      });
      ctx.restore();
      ctx.strokeStyle = C.ring; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
      const p = 1 + sin(t * 2.4) * 0.1 + boost * 0.4;
      g = ctx.createRadialGradient(cx, cy + R * 0.1, 0, cx, cy + R * 0.1, R * 0.6 * p);
      g.addColorStop(0, `rgba(255,244,200,${glow})`); g.addColorStop(0.3, `rgba(255,170,50,${glow})`); g.addColorStop(1, "rgba(255,120,0,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy + R * 0.1, R * 0.62 * p, 0, TAU); ctx.fill();
      for (let k = 0; k < 4; k++) {
        ctx.fillStyle = k % 2 ? C.cap1 : C.cap2; ctx.beginPath();
        ctx.roundRect(cx - R * (0.32 - k * 0.02), cy + R * (0.95 + k * 0.12), R * (0.64 - k * 0.04), R * 0.09, 3); ctx.fill();
      }
    }

    let last = performance.now();
    function frame(now) {
      const dt = Math.min((now - last) / 1000, 0.05); last = now; t += dt;
      mouse.x += (mouse.tx - mouse.x) * 0.06; mouse.y += (mouse.ty - mouse.y) * 0.06;
      if (auto && !mouse.down) yaw += dt * 0.16;
      const Y = yaw + mouse.x * 0.9, Pt = pit + mouse.y * 0.4;
      const ign = ease((t - t0) / 2.8);
      const fl = ign < 0.6 ? 0.55 + 0.45 * Math.abs(sin((t - t0) * 38)) : 1;
      const glow = Math.min(1, ign * fl + boost * 0.5);
      const nk = ease(((t - t0) / 2.8 - 0.35) / 0.65);
      boost *= 0.93;
      ctx.clearRect(0, 0, W, H);

      dust.forEach((d) => {
        d.y -= d.s * dt; if (d.y < 0) d.y = 1;
        const x = d.x * W - mouse.x * 30 * d.z, y = d.y * H - mouse.y * 20 * d.z;
        ctx.fillStyle = `rgba(${C.dot},${(0.25 + 0.4 * sin(t * 2 + d.ph)) * d.z * 0.45})`;
        ctx.beginPath(); ctx.arc(x, y, 0.6 + d.z * 1.3, 0, TAU); ctx.fill();
      });

      const pr = nodes.map((n) => {
        const bob = sin(t * 0.9 + n.ph) * 0.08;
        const q = proj(rot([n.p[0] * nk, (n.p[1] + bob) * nk, n.p[2] * nk], Y, Pt)); q.n = n; return q;
      });

      ctx.lineWidth = 1;
      links.forEach(([i, j]) => {
        const a = pr[i], b = pr[j], d = (2 - (a.z + b.z) / 2 / 3) / 2;
        ctx.setLineDash([4, 6]); ctx.lineDashOffset = -t * 16;
        ctx.strokeStyle = `rgba(${C.link},${0.5 * nk * Math.min(1, d)})`;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      });
      ctx.setLineDash([]);
      pr.forEach((a) => { ctx.strokeStyle = `rgba(${C.link},${0.22 * nk})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(cx, cy); ctx.stroke(); });

      const far = pr.filter((p) => p.z > 0).sort((a, b) => b.z - a.z);
      const near = pr.filter((p) => p.z <= 0).sort((a, b) => b.z - a.z);
      const S = Math.max(11, R * 0.2);
      const drawNode = (q) => {
        const n = q.n, sc = q.s, r = S * 1.15 * sc * nk, h = n.hot;
        ctx.globalAlpha = 0.6 + 0.4 * Math.min(1, sc / 1.1);
        ctx.fillStyle = C.nodeFill; ctx.strokeStyle = n.type % 2 || h > 0.1 ? C.s2 : C.s1; ctx.lineWidth = 2;
        ctx.shadowColor = h > 0.1 ? C.pkHex : "rgba(21,93,252,.25)"; ctx.shadowBlur = h > 0.1 ? 18 * h : 8;
        ctx.beginPath(); ctx.arc(q.x, q.y, r * (1 + 0.25 * h), 0, TAU); ctx.fill(); ctx.shadowBlur = 0; ctx.stroke();
        glyph(n.type, q.x, q.y, S * sc * nk);
        ctx.fillStyle = C.label; ctx.font = `600 ${Math.max(9, S * 0.5 * sc)}px system-ui, "Segoe UI", sans-serif`; ctx.textAlign = "center";
        ctx.fillText(n.label, q.x, q.y + r + S * 0.7 * sc); ctx.globalAlpha = 1;
      };
      far.forEach(drawNode); drawBulb(ign, glow, Y, Pt);

      spawn -= dt;
      if (spawn < 0 && ign > 0.7 && !reduce) { spawn = 0.16; packets.push({ i: Math.floor(Math.random() * nodes.length), k: 0 }); }
      packets = packets.filter((p) => {
        p.k += dt * 0.6;
        if (p.k >= 1) { boost = Math.min(1, boost + 0.12); return false; }
        if (p.k < 0) return true;
        const q = pr[p.i], x = q.x + (cx - q.x) * p.k, y = q.y + (cy - q.y) * p.k;
        ctx.fillStyle = `rgba(${C.link},${1 - p.k})`; ctx.shadowColor = C.pkHex; ctx.shadowBlur = 14;
        ctx.beginPath(); ctx.arc(x, y, 3, 0, TAU); ctx.fill(); ctx.shadowBlur = 0; return true;
      });
      near.forEach(drawNode);

      ripples = ripples.filter((r) => {
        r.k += dt * 0.9; if (r.k >= 1) return false;
        ctx.strokeStyle = `rgba(${C.link},${1 - r.k})`; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(r.x, r.y, R * (0.4 + r.k * 2.2), 0, TAU); ctx.stroke(); return true;
      });

      let hv = -1;
      pr.forEach((q, i) => { if (Math.hypot(q.x - mouse.px, q.y - mouse.py) < S * 1.4 * q.s && nk > 0.9) hv = i; });
      nodes.forEach((n, i) => (n.hot += ((i === hv ? 1 : 0) - n.hot) * 0.15));
      if (hv !== hover) {
        hover = hv;
        if (hv >= 0) { tip.innerHTML = `<b>${nodes[hv].label}</b><br>${nodes[hv].desc}`; cv.style.cursor = "pointer"; }
        else cv.style.cursor = mouse.down ? "grabbing" : "grab";
      }
      if (hv >= 0) { tip.style.left = pr[hv].x + "px"; tip.style.top = pr[hv].y + "px"; }
      tip.style.opacity = hv >= 0 ? 1 : 0;
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);

    const rel = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const onMove = (e) => {
      const [x, y] = rel(e); mouse.px = x; mouse.py = y;
      if (mouse.down) {
        yaw += (x - mouse.lx) * 0.008; pit = Math.max(-0.6, Math.min(0.9, pit + (y - mouse.ly) * 0.005));
        mouse.moved += Math.abs(x - mouse.lx); mouse.lx = x; mouse.ly = y;
      } else { mouse.tx = x / W - 0.5; mouse.ty = y / H - 0.5; }
    };
    const onDown = (e) => {
      const [x, y] = rel(e); mouse.down = true; mouse.moved = 0; mouse.lx = x; mouse.ly = y; mouse.px = x; mouse.py = y;
      cv.setPointerCapture(e.pointerId);
    };
    const onUp = (e) => {
      mouse.down = false; const [x, y] = rel(e);
      if (mouse.moved < 6) {
        ripples.push({ x: cx, y: cy, k: 0 }); boost = 1;
        if (hover >= 0) { packets.push({ i: hover, k: 0 }); ripples.push({ x, y, k: 0.3 }); }
        else for (let i = 0; i < nodes.length; i++) packets.push({ i, k: -i * 0.05 });
      }
    };
    const onCancel = () => { mouse.down = false; };
    const onLeave = () => { mouse.px = mouse.py = -999; mouse.tx = mouse.ty = 0; };
    cv.addEventListener("pointermove", onMove);
    cv.addEventListener("pointerdown", onDown);
    cv.addEventListener("pointerup", onUp);
    cv.addEventListener("pointercancel", onCancel);
    cv.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      cv.removeEventListener("pointermove", onMove);
      cv.removeEventListener("pointerdown", onDown);
      cv.removeEventListener("pointerup", onUp);
      cv.removeEventListener("pointercancel", onCancel);
      cv.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div className={`relative h-full w-full ${className}`}>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 block h-full w-full cursor-grab touch-pan-y"
        aria-label="Animated 3D network of ideas around a glowing lightbulb"
      />
      <div
        ref={tipRef}
        className="pointer-events-none absolute z-10 max-w-[200px] -translate-x-1/2 -translate-y-[135%] rounded-xl border border-slate-200 bg-white px-3 py-2 text-[13px] leading-snug text-slate-900 opacity-0 shadow-lg transition-opacity"
      />
    </div>
  );
}