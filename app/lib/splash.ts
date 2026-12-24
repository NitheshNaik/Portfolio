// Geometry and drawing for the "symbiote" theme splash (see themeSwitch.ts).

const TAU = Math.PI * 2;
const SAMPLES = 260;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (v: number) => 1 - (1 - clamp01(v)) ** 3;
const between = (min: number, max: number) => min + Math.random() * (max - min);

type Point = [number, number];

/** Closed, smoothed SVG path through the points. */
function smoothPath(points: Point[]): string {
  const mid = (a: Point, b: Point) =>
    `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`;
  let d = `M${mid(points[points.length - 1], points[0])}`;
  points.forEach((pt, i) => {
    d += `Q${pt[0].toFixed(1)} ${pt[1].toFixed(1)} ${mid(pt, points[(i + 1) % points.length])}`;
  });
  return `${d}Z`;
}

/** A random splat centred on (x, y) that covers a w × h screen at progress 1. */
export function createSplash(x: number, y: number, w: number, h: number) {
  const reach = Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
  const phase = [0, 1, 2, 3].map(() => between(0, TAU));

  const count = 22;
  const tendrils = Array.from({ length: count }, (_, i) => ({
    angle: ((i + between(-0.35, 0.35)) / count) * TAU,
    width: between(0.035, 0.085),
    length: reach * between(0.16, 0.6),
    delay: between(0, 0.28),
  }));

  const drops = Array.from({ length: 34 }, () => ({
    angle: between(0, TAU),
    distance: reach * between(0.2, 0.95),
    size: between(3, 15),
    delay: between(0, 0.2),
  }));

  // Bursts out, hangs for a moment like thick goo, then swallows the screen.
  const body = (p: number) =>
    reach * (0.17 * easeOut(p / 0.25) + 1.2 * clamp01((p - 0.15) / 0.85) ** 2.1);

  /** Distance from the centre to the goo's edge at progress p, by angle. */
  const edgeAt = (p: number) => {
    const base = body(p);
    const grown = tendrils.map((t) => t.length * easeOut((p - t.delay) / 0.4));
    return (a: number) => {
      let r =
        base *
        (1 + 0.09 * Math.sin(3 * a + phase[0]) + 0.06 * Math.sin(8 * a + phase[1]));
      tendrils.forEach((t, k) => {
        const off = Math.atan2(Math.sin(a - t.angle), Math.cos(a - t.angle)) / t.width;
        if (Math.abs(off) < 4) r += grown[k] * Math.exp(-(Math.abs(off) ** 1.6));
      });
      return r;
    };
  };

  // bends the tendrils so they writhe instead of pointing straight out
  const bend = (r: number) => 0.1 * Math.sin((r / reach) * 7 + phase[2]);

  /** Outline at progress p, pulled in by `inset` pixels. */
  const outline = (p: number, inset = 0): string => {
    const edge = edgeAt(p);
    const points: Point[] = [];
    for (let i = 0; i < SAMPLES; i++) {
      const a = (i / SAMPLES) * TAU;
      const r = Math.max(0, edge(a) - inset);
      const bent = a + bend(r);
      points.push([x + Math.cos(bent) * r, y + Math.sin(bent) * r]);
    }
    return smoothPath(points);
  };

  /** Whether the goo has reached a point on screen by progress p. */
  const covers = (px: number, py: number, p: number): boolean => {
    const r = Math.hypot(px - x, py - y);
    return edgeAt(p)(Math.atan2(py - y, px - x) - bend(r)) >= r;
  };

  /** Paints the goo between the outline at p and the opening at `hole`. */
  const draw = (ctx: CanvasRenderingContext2D, p: number, hole: number) => {
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#050507";
    ctx.fill(new Path2D(outline(p)));

    // wet highlights just inside the edge
    ctx.globalCompositeOperation = "source-atop";
    const shine = ctx.createLinearGradient(0, 0, w, h);
    shine.addColorStop(0, "rgba(226,232,240,0.75)");
    shine.addColorStop(0.5, "rgba(148,163,184,0.3)");
    shine.addColorStop(1, "rgba(226,232,240,0.6)");
    ctx.strokeStyle = shine;
    ctx.lineJoin = "round";
    ctx.globalAlpha = 0.22;
    ctx.lineWidth = 12;
    ctx.stroke(new Path2D(outline(p, 12)));
    ctx.globalAlpha = 1;
    ctx.lineWidth = 1.6;
    ctx.stroke(new Path2D(outline(p, 8)));

    // flung droplets, stretched along their flight while moving
    ctx.globalCompositeOperation = "source-over";
    drops.forEach((d) => {
      const flight = (p - d.delay) / 0.4;
      if (flight <= 0) return;
      const r = d.distance * easeOut(flight);
      const stretch = 1 + 2.2 * (1 - clamp01(flight));
      ctx.save();
      ctx.translate(x + Math.cos(d.angle) * r, y + Math.sin(d.angle) * r);
      ctx.rotate(d.angle);
      ctx.fillStyle = "#050507";
      ctx.beginPath();
      ctx.ellipse(0, 0, d.size * stretch, d.size / Math.sqrt(stretch), 0, 0, TAU);
      ctx.fill();
      ctx.rotate(-d.angle);
      ctx.fillStyle = "rgba(226,232,240,0.55)";
      ctx.beginPath();
      ctx.ellipse(-d.size * 0.3, -d.size * 0.35, d.size * 0.22, d.size * 0.13, -0.6, 0, TAU);
      ctx.fill();
      ctx.restore();
    });

    // open up the middle; slightly small, so goo overlaps the new theme's edge
    if (hole > 0) {
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "#000";
      ctx.fill(new Path2D(outline(hole, 1.5)));
    }
  };

  return { outline, covers, draw };
}
