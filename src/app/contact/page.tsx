import type { Metadata } from "next";
import "../site.css";
import PublicNav from "@/components/layout/PublicNav";
import PublicFooter from "@/components/layout/PublicFooter";
import ReserveForm from "@/components/site/ReserveForm";

export const metadata: Metadata = {
  title: "Reserve a kit | Soilify Labs",
  description: "Reserve a Soilify starter kit: one soil sensor and one gateway for $100, plus $5 a month for the app. No payment now.",
};

export default function ContactPage() {
  return (
    <div className="site">
      <PublicNav />
      <main>
        <section className="s-section s-reserve">
          <div className="s-wrap s-kit s-kit-form">
            <div>
              <h1 className="s-h1">Reserve a kit</h1>
              <p className="s-lede">
                Tell us a little about your farm and you&apos;re on the list for the next batch.
                There&apos;s no payment now. When kits are ready we&apos;ll email you, and you can
                decide then.
              </p>
              <table className="s-bill">
                <tbody>
                  <tr><th scope="row">Sensor<span>Probe, solar panel, battery, radio and case</span></th><td>$75</td></tr>
                  <tr><th scope="row">Gateway<span>Plugs into an outlet and joins your Wi-Fi</span></th><td>$25</td></tr>
                  <tr className="s-bill-total"><th scope="row">Starter kit</th><td>$100</td></tr>
                  <tr><th scope="row">App<span>Watering call, texts, charts and photo checks</span></th><td>$5 a month</td></tr>
                </tbody>
              </table>
              <p className="s-body">
                You&apos;ll need an outlet and Wi-Fi within radio range of the field for the gateway.
                The sensors themselves need neither. Soilify is still in pilots, so expect to be asked
                what&apos;s working and what isn&apos;t.
              </p>
            </div>
            <ReserveForm />
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
