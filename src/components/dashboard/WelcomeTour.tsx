"use client";

import { useEffect, useState } from "react";

const SLIDES = [
  { title: "Welcome to Soilify", text: "A quick look around before you start. It takes about twenty seconds, and you can replay it from Help." },
  { title: "Start at the top", text: "The first thing you see is today's call: water, or leave it. It checks today's weather against each of your sensors and names the spots that need it." },
  { title: "Sensors look after themselves", text: "They check in every 15 minutes. Readings, charts and alerts update on their own, so there's nothing to refresh." },
  { title: "Something not working?", text: "Help has the setup steps, common questions, and what to check when a sensor goes quiet." },
];

const STORAGE_KEY = "soilify_tour_seen";

export default function WelcomeTour() {
  const [open, setOpen] = useState(false);
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    try {
      if (!localStorage.getItem(STORAGE_KEY)) setOpen(true);
    } catch { /* private mode — skip the tour */ }
  }, []);

  const dismiss = () => {
    try { localStorage.setItem(STORAGE_KEY, "1"); } catch { /* ignore */ }
    setOpen(false);
  };

  if (!open) return null;

  const { title, text } = SLIDES[slide];
  const isLast = slide === SLIDES.length - 1;

  return (
    <div className="tour-backdrop d-tour" role="dialog" aria-modal="true" aria-labelledby="tour-title">
      <div className="tour-card">
        <h2 id="tour-title">{title}</h2>
        <p>{text}</p>
        <div className="d-row">
          <span className="d-fine">{slide + 1} of {SLIDES.length}</span>
          <span className="d-buttons">
            {!isLast && <button onClick={dismiss} className="d-textbtn">Skip</button>}
            <button autoFocus onClick={() => (isLast ? dismiss() : setSlide((s) => s + 1))} className="btn-primary">
              {isLast ? "Go to my farm" : "Next"}
            </button>
          </span>
        </div>
      </div>
    </div>
  );
}
