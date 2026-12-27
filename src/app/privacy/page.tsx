import "../site.css";
import PublicNav from "@/components/layout/PublicNav";
import PublicFooter from "@/components/layout/PublicFooter";

export const metadata = { title: "Privacy policy | Soilify Labs" };

export default function PrivacyPage() {
  return (
    <div className="site">
      <PublicNav />
      <main>

      <section className="s-pagehead">
          <div className="s-wrap">
            <h1>Privacy policy</h1>
            <p className="s-lede">Last updated December 2026</p>
          </div>
        </section>

      <section className="s-section">
        <div className="s-wrap s-legal">

          <p>
            Soilify Labs (&quot;we&quot;, &quot;us&quot;) provides soil-monitoring hardware and
            software for small farms. This policy explains what data our website and iOS app
            collect, why, and how it&apos;s handled.
          </p>

          <div>
            <h2>Information we collect</h2>
            <ul>
              <li><strong>Account information</strong>: your name and email address, provided by Google or Apple when you sign in. We never see or store your password.</li>
              <li><strong>Kit reservations</strong>: the name, email, farm size, location and message you send when you reserve a kit, used only to follow up with you.</li>
              <li><strong>Farm location</strong>: latitude/longitude you provide, used to fetch local weather and calculate watering recommendations.</li>
              <li><strong>Phone number</strong>: optional, used only to send SMS alerts when your soil moisture crosses a threshold you set.</li>
              <li><strong>Sensor readings</strong>: soil moisture, temperature, and related data sent automatically by your Soilify hardware.</li>
              <li><strong>Photos</strong>: crop photos you choose to submit for AI plant-health analysis, taken with your camera or chosen from your photo library. Photos are analyzed and stored so you can review past diagnoses.</li>
              <li><strong>Push notification token</strong>: a device identifier used to deliver app notifications, generated only if you enable notifications in the app.</li>
            </ul>
          </div>

          <div>
            <h2>How we use it</h2>
            <p>
              Your data is used only to operate Soilify Labs: showing your dashboard, calculating
              irrigation recommendations, running AI plant-health diagnosis, and sending the
              alerts you&apos;ve opted into. We do not sell your personal data.
            </p>
          </div>

          <div>
            <h2>Third parties we use</h2>
            <ul>
              <li><strong>Supabase</strong>: hosts our database and handles authentication.</li>
              <li><strong>Google / Apple</strong>: sign-in providers. We only receive your name and email from them.</li>
              <li><strong>Anthropic</strong>: powers AI crop-photo and soil diagnosis. Photos and readings you submit for diagnosis are sent to Anthropic&apos;s API for analysis.</li>
              <li><strong>TextBelt</strong>: delivers SMS soil alerts to the phone number you provide.</li>
              <li><strong>Open-Meteo</strong>: public weather data, queried using your farm&apos;s coordinates (no personal data sent).</li>
              <li><strong>Resend</strong>: emails us when you reserve a kit, so your reservation details pass through it.</li>
              <li><strong>Vercel</strong>: hosts our website and app backend.</li>
            </ul>
          </div>

          <div>
            <h2>Your choices</h2>
            <p>
              You can delete your account and all associated data at any time from Settings in
              the app, or by contacting us. Push notifications, location, camera, and photo
              access can all be revoked at any time in your device&apos;s system settings.
            </p>
          </div>

          <div>
            <h2>Children</h2>
            <p>
              Soilify Labs is not directed at children under 13, and we do not knowingly collect
              data from them.
            </p>
          </div>

          <div>
            <h2>Contact</h2>
            <p>
              Questions about this policy or your data? Reach us via the{" "}
              <a href="/contact">contact page</a>.
            </p>
          </div>

        </div>
      </section>

      </main>
      <PublicFooter />
    </div>
  );
}
