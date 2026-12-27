import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import "../site.css";
import PublicNav from "@/components/layout/PublicNav";
import PublicFooter from "@/components/layout/PublicFooter";

export const metadata: Metadata = {
  title: "About | Soilify Labs",
  description: "Soilify Labs builds low-cost soil sensors so small farms can water by what the soil needs, not by a timer.",
};

export default function AboutPage() {
  return (
    <div className="site">
      <PublicNav />
      <main>
        <section className="s-pagehead">
          <div className="s-wrap">
            <h1>Small farms should get to see what&apos;s happening in their soil</h1>
            <p className="s-lede">
              Large operations have had soil sensors for years. The farms that feed their own towns
              mostly haven&apos;t, because the tools were built and priced for somebody else. Soilify
              Labs exists to change that.
            </p>
          </div>
        </section>

        <div className="s-band"><Image src="/site/scene/soil-still.jpg" alt="Cutaway of garlic roots and a sensor probe in the soil" fill priority sizes="100vw" /></div>

        <section className="s-section">
          <div className="s-wrap s-mid s-mid-top">
            <h2 className="s-h2">Why watering is harder than it looks</h2>
            <div className="s-prose">
              <p>
                Water is one of the few things a grower controls every day, and it&apos;s one of the
                hardest to judge. Two ends of the same field can dry at different speeds. Mulch hides
                what&apos;s going on under it. A hot, windy afternoon can pull out far more water than
                the calendar expected.
              </p>
              <p>
                Without a way to see underground, most people water on a schedule and add some extra
                to be safe. That costs money, and it can hurt the crop too. Uneven watering is one of
                the reasons tomatoes split before they can be picked.
              </p>
            </div>
          </div>
        </section>

        <section className="s-section s-deep">
          <div className="s-wrap">
            <h2 className="s-h2 s-h2-wide">What we hold ourselves to</h2>
            <dl className="s-quad s-trio">
              <div>
                <dt>A price a small farm can justify</dt>
                <dd>A kit is $100 and the app is $5 a month. You can start with a single sensor in the spot that worries you most, and only add more if the first one proves useful.</dd>
              </div>
              <div>
                <dt>An answer, not just a number</dt>
                <dd>The app combines your soil reading with local weather and tells you to water or hold off. The numbers behind that call are always there if you want to check the reasoning.</dd>
              </div>
              <div>
                <dt>Honesty about the limits</dt>
                <dd>The probe reads the top few inches and isn&apos;t calibrated to your soil type yet. We&apos;d rather say that up front than have you find out in the middle of a season.</dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="s-section">
          <div className="s-wrap s-mid s-mid-top">
            <h2 className="s-h2">Who builds it, and where it&apos;s going</h2>
            <div className="s-prose">
              <p>
                Soilify was started by Mohammed Aamish Mansuri, a high school student in Folsom,
                California, after a sensor he built helped bring his dad&apos;s lawn back. It&apos;s now
                in pilots with growers around Sacramento.
              </p>
              <p>
                Next up is a custom circuit board to replace the hand-wired version, calibration for
                different soil types, and probes that reach deeper into the root zone.
              </p>
              <Link href="/founder" className="s-link">Read the founder&apos;s story</Link>
            </div>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
