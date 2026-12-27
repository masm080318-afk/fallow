"use client";

import { useRouter } from "next/navigation";
import { Capacitor } from "@capacitor/core";

const SETUP_STEPS = [
  { title: "Plug in your gateway", text: "Anywhere near your Wi-Fi router. Give it a minute to start up." },
  { title: "Join “Soilify-Setup” on your phone", text: "It's a Wi-Fi network the gateway creates. A setup page opens by itself, like hotel Wi-Fi." },
  { title: "Enter your Wi-Fi + pairing code", text: "Pick your home Wi-Fi, type its password, and the 6-digit code from Settings. After that, sensors appear on their own." },
];

const DASHBOARD_GUIDE = [
  { title: "Today's call", text: "The answer at the top: water today and roughly how much, or leave it. It checks today's weather against every sensor that has reported in the last three hours and names the spots that need it. If readings have stopped coming in, it says so instead of guessing." },
  { title: "Sensors", text: "One row for each sensor. The marker shows where the soil sits between dry and wet: under 30% is dry, over 70% is wet. The line underneath is the last 24 hours." },
  { title: "Plant health", text: "AI looks at your recent readings, or at a photo you take, and explains what might be going on. Treat it as a second opinion." },
  { title: "Charts", text: "Every sensor gets its own chart. Each jump is a watering, and the slope after it shows how fast that spot dries out." },
];

const FAQS = [
  { q: "How often does my sensor update?", a: "Every 15 minutes. Field sensors sleep between readings to stretch battery life to months, wake up, take a reading, send it, and sleep again." },
  { q: "Why does it say “Offline”?", a: "It means no reading has arrived for over 35 minutes. Usually it's the gateway: check it has power and your Wi-Fi is up. If the gateway is fine, the sensor may be out of radio range or out of battery." },
  { q: "How does the watering advice work?", a: "We pull today's weather for your farm (temperature, humidity, wind, sun) and calculate how much water your crop loses to evaporation. The method is FAO-56, which is a published standard. Then we compare that against rain and your live soil reading. If the soil has enough, we tell you to skip." },
  { q: "How do I add another sensor?", a: "Just power it on within range of your gateway. It registers itself and shows up in Settings within 15 minutes as a new sensor. Choose “Give it a name” so you know which spot it's in." },
  { q: "How do I change my gateway's Wi-Fi?", a: "Hold the PRG button on the gateway, tap RST, then release PRG. The “Soilify-Setup” network comes back and you can enter the new Wi-Fi details." },
  { q: "What is the pairing code?", a: "A 6-digit code that links your gateway to your account, a bit like a mailbox number for your farm's data. It's in Settings under Gateway pairing, and you only ever type it once per gateway." },
  { q: "Can my family see the farm?", a: "Yes. In Settings, choose “Get a share link”. Anyone who opens it and signs in with Google sees your farm's live dashboard." },
];

export default function HelpPage() {
  const router = useRouter();

  const replayTour = () => {
    try { localStorage.removeItem("soilify_tour_seen"); } catch { /* ignore */ }
    router.push("/dashboard");
  };

  return (
    <main className="d-wrap d-page">
      <div className="d-pagehead">
        <h1>Help</h1>
        <p>Setting up, reading the dashboard, and what to check when a sensor goes quiet.</p>
      </div>

      <section className="d-setting">
        <h2 className="d-h2">Set up your gateway</h2>
        <ol className="d-steps">
          {SETUP_STEPS.map(({ title, text }) => <li key={title}><strong>{title}</strong>{text}</li>)}
        </ol>
      </section>

      <section className="d-setting">
        <h2 className="d-h2">Reading the dashboard</h2>
        <dl className="d-guide">
          {DASHBOARD_GUIDE.map(({ title, text }) => <div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}
        </dl>
      </section>

      <section className="d-setting">
        <h2 className="d-h2">Common questions</h2>
        <div>
          {FAQS.map(({ q, a }) => (
            <details key={q} className="faq"><summary>{q}</summary><div className="faq-body">{a}</div></details>
          ))}
        </div>
      </section>

      <div className="d-buttons">
        <button onClick={replayTour} className="btn-secondary">Replay the tour</button>
        {!Capacitor.isNativePlatform() && <a href="/contact" className="btn-secondary">Contact us</a>}
      </div>
    </main>
  );
}
