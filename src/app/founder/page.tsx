import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import "../site.css";
import PublicNav from "@/components/layout/PublicNav";
import PublicFooter from "@/components/layout/PublicFooter";

export const metadata: Metadata = {
  title: "About the founder | Soilify Labs",
  description:
    "Mohammed Aamish Mansuri is a high school student in Folsom, California who builds Soilify's sensors, firmware and app.",
};

export default function FounderPage() {
  return (
    <div className="site">
      <PublicNav />
      <main>
        <section className="s-founder s-founder-head">
          <div className="s-founder-photo">
            <Image
              src="/site/node-on-bench.jpg"
              alt="Mohammed's hand holding a sensor over a workbench with a soldering iron, screwdrivers and tape"
              fill
              priority
              sizes="(max-width: 860px) 100vw, 50vw"
            />
          </div>
          <div className="s-founder-copy">
            <h1>Mohammed Aamish Mansuri</h1>
            <p className="s-lede">
              Founder of Soilify Labs and a high school student in Folsom, California. He designs the
              sensors, writes the code that runs on them, and builds the app that reads them.
            </p>
          </div>
        </section>

        <article className="s-story">
          <h2>It started with a dead lawn</h2>
          <p>
            My dad&apos;s lawn was dead, so I built a sensor that could tell him when the soil
            was actually dry. He watered only when it needed it. The grass came back, and he cut his water use by about two-thirds.
          </p>
          <p>
            That&apos;s one backyard, not a study, and I try to be careful about how I talk about it.
            But it&apos;s why I kept going.
          </p>

          <h2>Then I talked to farmers</h2>
          <p>
            Two tomato growers told me they were losing fruit to cracking because their
            watering was uneven. Most small farms water on a timer or by feel, and a timer
            doesn&apos;t know it rained on Tuesday. That was the same problem as the lawn, except
            now it cost somebody money on every plant.
          </p>
          <p>
            Those conversations changed what I was building. A lawn sensor only has to be
            interesting. A farm sensor has to survive heat and weather, send data from somewhere
            with no Wi-Fi, and give an answer quickly to someone who has other things to do.
          </p>

          <h2>Most of the work is fixing what breaks</h2>
          <p>
            Early boards kept restarting right when they tried to send data. The radio pulled
            so much current that the voltage dropped and the board shut off. I fixed the power
            and added a watchdog timer, so a sensor out in a field can recover without anyone
            touching it.
          </p>
          <p>
            Another time everything looked like it was working, but the dashboard was empty.
            The gateway said it was sending, and the server was rejecting every upload.
            It was sending them to the wrong address.
          </p>
          <p>
            Neither of those makes a good demo, but that kind of thing is most of the job. Hardware
            in a field has to keep working when nobody is watching it.
          </p>

          <h2>What I&apos;m working on now</h2>
          <p>
            I&apos;m designing a custom circuit board to replace the hand-wired version, working
            toward calibrating for different soil types, and getting sensors onto more farms. Calibration is the big one. Right now the
            sensors show trends well, but I don&apos;t want to promise an exact number until I&apos;ve
            earned it.
          </p>
          <p>
            Outside of Soilify, I co-founded Crayons for Change, a nonprofit that gets school
            supplies to kids who need them.
          </p>

          <div className="s-story-end">
            <p>Grow something near Sacramento, or just have a question about the hardware?</p>
            <Link href="/contact" className="s-btn">Get in touch</Link>
          </div>
        </article>
      </main>
      <PublicFooter />
    </div>
  );
}
