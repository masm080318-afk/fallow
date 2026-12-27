"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";

const SIZES = "max(100vw, 178vh)";
const clamp = (n: number) => Math.min(1, Math.max(0, n));
/** 0 to 1 between a and b, eased at both ends. */
const ease = (p: number, a: number, b: number) => {
  const t = clamp((p - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const DRY = 24;
const WATERED = 61;

/**
 * The opening scene. Scrolling moves through a garlic row, past the leaves and
 * down into the soil, then soaks the ground around the probe.
 */
export default function FieldScene() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = (name: string) => el.querySelector<HTMLElement>(`[data-l="${name}"]`)!;
    const [bg, node, fg, above, leafA, leafB, cover, below, cut, wet, t1, t2, tag, num, call] = [
      "bg", "node", "fg", "above", "leafA", "leafB", "cover", "below", "cut", "wet", "t1", "t2", "tag", "num", "call",
    ].map(q);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const draw = (p: number) => {
      const push = still ? 0 : ease(p, 0.04, 0.46);
      bg.style.transform = `scale(${lerp(1.02, 1.16, push)})`;
      node.style.transform = `scale(${lerp(1, 1.62, push)})`;
      fg.style.transform = `scale(${lerp(1, 2.7, push)})`;

      const out = ease(p, 0.12, 0.26);
      t1.style.opacity = String(1 - out);
      t1.style.transform = `translateY(${still ? 0 : out * -48}px)`;
      t1.style.visibility = out >= 1 ? "hidden" : "visible";

      // Two banks of leaves cross in front of the lens: one rises, the other falls.
      const a = lerp(120, -120, ease(p, 0.17, 0.66));
      const b = lerp(-125, 125, ease(p, 0.2, 0.64));
      leafA.style.transform = `translateY(${a}%) rotate(${lerp(-7, 5, p * 1.6)}deg) scale(1.5)`;
      leafB.style.transform = `translateY(${b}%) rotate(${lerp(8, -6, p * 1.6)}deg) scale(1.55)`;
      leafA.style.visibility = leafB.style.visibility = still || p < 0.15 || p > 0.68 ? "hidden" : "visible";
      cover.style.opacity = String(ease(p, 0.36, 0.41) * (1 - ease(p, 0.42, 0.47)));

      const under = p > 0.41;
      above.style.visibility = under ? "hidden" : "visible";
      below.style.visibility = under ? "visible" : "hidden";
      const settle = still ? 1 : ease(p, 0.4, 0.66);
      cut.style.transform = `translateY(${lerp(16, 0, settle)}%) scale(${lerp(1.32, 1, settle)})`;

      const show = ease(p, 0.55, 0.64);
      t2.style.opacity = tag.style.opacity = String(show);
      t2.style.transform = `translateY(${still ? 0 : (1 - show) * 36}px)`;

      // Water soaks down from the surface (about 31% down the image) past the probe tip.
      const soak = clamp((p - 0.67) / 0.25);
      const front = lerp(24, 112, soak);
      wet.style.setProperty("--front", `${front}%`);
      const reading = Math.round(lerp(DRY, WATERED, ease(front, 36, 84)));
      num.textContent = `${reading}%`;
      const fine = reading >= 50;
      call.textContent = fine ? "No watering needed" : "Water today";
      tag.dataset.state = fine ? "ok" : "dry";
    };

    let target = 0, now = -1, raf = 0;
    const read = () => {
      const r = el.getBoundingClientRect();
      target = clamp(-r.top / Math.max(1, r.height - window.innerHeight));
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const tick = () => {
      raf = 0;
      now = now < 0 || still ? target : now + (target - now) * 0.16;
      if (Math.abs(target - now) < 0.0004) now = target;
      draw(now);
      if (now !== target) raf = requestAnimationFrame(tick);
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, []);

  return (
    <section className="fs" ref={root} data-scene>
      <div className="fs-stage">
        <div className="fs-layer" data-l="above">
          <div className="fs-plane fs-plane-field">
            <div className="fs-img" data-l="bg"><Image src="/site/scene/field.webp" alt="" fill priority sizes={SIZES} /></div>
            <div className="fs-img" data-l="node"><Image src="/site/scene/sensor.webp" alt="A white Soilify sensor with a solar panel and antenna, sitting between garlic plants in a mulched row" fill priority sizes={SIZES} /></div>
            <div className="fs-img" data-l="fg"><Image src="/site/scene/leaves.webp" alt="" fill loading="eager" sizes={SIZES} /></div>
          </div>
          <div className="fs-shade fs-shade-field" />
        </div>

        <div className="fs-layer" data-l="below" style={{ visibility: "hidden" }}>
          <div className="fs-plane fs-plane-cut">
            <div className="fs-img" data-l="cut">
              <Image src="/site/scene/field.webp" alt="" fill sizes={SIZES} className="fs-far" />
              <Image src="/site/scene/soil-dry.webp" alt="Cutaway of the ground: garlic roots on either side of the sensor's probe, which reaches a few inches into the soil" fill loading="eager" sizes={SIZES} />
              <div className="fs-wet" data-l="wet"><Image src="/site/scene/soil-wet.webp" alt="" fill loading="eager" sizes={SIZES} /></div>
              <div className="fs-tag" data-l="tag" data-state="dry">
                <span className="fs-num" data-l="num">{DRY}%</span>
                <span data-l="call">Water today</span>
              </div>
            </div>
          </div>
          <div className="fs-shade fs-shade-cut" />
        </div>

        <div className="fs-cover" data-l="cover" />
        <div className="fs-leaf" data-l="leafA" style={{ visibility: "hidden" }}><Image src="/site/scene/pass-a.webp" alt="" fill loading="eager" sizes={SIZES} /></div>
        <div className="fs-leaf" data-l="leafB" style={{ visibility: "hidden" }}><Image src="/site/scene/pass-b.webp" alt="" fill loading="eager" sizes={SIZES} /></div>

        <div className="fs-copy fs-copy-1" data-l="t1">
          <h1>Know what your soil needs before you water it</h1>
          <p>
            Soilify is a solar-powered sensor that sits in your field and reads the ground every
            15 minutes. It checks that reading against your local weather, then tells your phone
            whether to water today or leave it alone.
          </p>
          <div className="fs-actions">
            <Link href="/contact" className="s-btn">Reserve a kit</Link>
            <a href="#problem" className="s-link">How it works</a>
          </div>
        </div>

        <div className="fs-copy fs-copy-2" data-l="t2" style={{ opacity: 0 }}>
          <h2>What matters is happening a few inches down</h2>
          <p>
            Mulch can look bone dry while the soil under it is still holding plenty of water. A crust
            can look damp while the ground beneath it has nothing left. The probe sits under
            all of that, so when you irrigate, you see the water arrive.
          </p>
        </div>
      </div>
    </section>
  );
}
