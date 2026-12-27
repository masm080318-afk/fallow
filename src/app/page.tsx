import Link from "next/link";
import Image from "next/image";
import "./site.css";
import PublicNav from "@/components/layout/PublicNav";
import PublicFooter from "@/components/layout/PublicFooter";
import FieldScene from "@/components/site/FieldScene";

const STAGES = [
  {
    title: "In the field",
    lead: "One sensor for each spot you water separately.",
    body: "Push the probe into the ground near the plants and leave it. A solar panel keeps the battery charged, so there is nothing to plug in and no wire to trench. The sensor sleeps most of the time, wakes every 15 minutes, takes a reading, sends it by long-range radio, and goes back to sleep. It never needs Wi-Fi of its own.",
  },
  {
    title: "At the barn or house",
    lead: "One gateway listens for all of them.",
    body: "The gateway plugs into an ordinary outlet and joins your Wi-Fi. You set it up from your phone: pick your network, type the 6-digit code from the app, and you're done. After that, any sensor you power on in range registers itself. How far the signal reaches depends on trees, buildings and hills, so we test each spot during a pilot install.",
  },
  {
    title: "On your phone",
    lead: "A straight answer, with the reasons underneath.",
    body: "Open the app and the first thing you see is today's call: water, or hold off. Below it are the live reading for each sensor, the weather that went into the decision, and charts for the last day, week or month. You can share the farm with family or a worker by sending them a link.",
  },
];

const APP = [
  ["The daily watering call", "The app estimates how much water your crop lost to the air that day from temperature, humidity, wind and sun. It uses FAO-56, a published standard for this kind of math. Then it subtracts any rain and checks the result against what your sensor is reading."],
  ["Texts when a spot runs dry", "You choose the moisture level that worries you. If a reading drops below it, you get a text, so you're not relying on remembering to open an app in the middle of a harvest."],
  ["A record of every irrigation", "Each time you water, the line on the chart jumps and then slowly falls. After a few rounds you can see how long a watering really lasts in each part of the field, and stop guessing at the interval. You can also export everything as a CSV."],
  ["A second opinion on a sick plant", "Take a photo of a leaf that looks off. AI looks at it together with your recent soil readings and suggests what could be going on. It's a starting point, not a diagnosis."],
];

const QUESTIONS = [
  ["How accurate is it?", "Good at trends, not yet at exact numbers. You can trust it to show that a field is drying out faster than it did last week. You shouldn't treat 42% as a lab measurement, because the sensors aren't calibrated to individual soil types yet. That's the main thing being worked on, and until it's done, use the reading as a guide and keep checking the field yourself."],
  ["How deep does the probe reach?", "It reads the top few inches of soil. That's useful for seeing whether water got under the mulch and how quickly the surface layer dries, but it won't tell you what is happening down at the bottom of a deep root zone. Deeper probes are planned."],
  ["What if my Wi-Fi goes down?", "Sensors keep taking readings, but the gateway can't pass them along, so you'll see a gap in the chart for that stretch. Nothing breaks, and new readings show up again once the connection is back."],
  ["Which crops does it work for?", "The watering math has settings for tomatoes, peppers, corn, leafy greens and general garden beds. If you grow something else, the moisture readings and alerts work the same way, and you can tell us what you'd want added."],
  ["What happens after I reserve?", "You go on the list for the next batch, and we email you when it's ready. There's no payment when you reserve and no obligation to buy when we write back."],
];

export default function Home() {
  return (
    <div className="site">
      <PublicNav overlay />
      <main>
        <FieldScene />

        <section id="problem" className="s-section s-lift">
          <div className="s-wrap s-mid">
            <h2 className="s-h2">Most small farms still water on a timer or by feel</h2>
            <div className="s-cols">
              <p>
                A timer doesn&apos;t know it rained on Tuesday. It doesn&apos;t know the north end of
                the field drains slower than the south, or that this week is ten degrees hotter
                than last week. It just runs.
              </p>
              <p>
                So growers water a little extra to be safe, which wastes water and washes out
                nutrients. Or they hold back and lose crop. Two tomato growers we talked to were
                losing fruit to cracking because their watering was uneven.
              </p>
            </div>
          </div>
        </section>

        <section className="s-real">
          <div className="s-wrap s-real-grid">
            <figure className="s-real-main">
              <Image src="/site/node-in-grass.jpg" alt="The real Soilify sensor in green grass, with its solar panel and antenna" fill sizes="(max-width: 860px) 100vw, 56vw" />
              <figcaption>Photo of a working prototype. The field scene above is a 3D render.</figcaption>
            </figure>
            <div className="s-real-copy">
              <h2 className="s-h2">Built by hand, and built to stay outside</h2>
              <p>
                Every sensor is assembled by hand. The case is 3D printed in ASA, a plastic chosen
                because it holds up to sun and heat better than the usual printing materials. The
                panel on top charges a lithium battery, and the antenna on the side is what carries
                readings back across the field.
              </p>
              <p>
                The probe is capacitive, which means it senses moisture without any bare metal
                touching the soil. Cheap probes with exposed metal corrode. This kind avoids that.
              </p>
              <dl className="s-specs">
                <div><dt>Reads</dt><dd>Every 15 minutes</dd></div>
                <div><dt>Depth</dt><dd>Top few inches of soil</dd></div>
                <div><dt>Power</dt><dd>Solar panel and lithium battery</dd></div>
                <div><dt>Radio</dt><dd>LoRa at 915 MHz, long range and low power</dd></div>
              </dl>
            </div>
          </div>
        </section>

        <section id="how" className="s-section">
          <div className="s-wrap">
            <h2 className="s-h2 s-h2-wide">How a reading gets from the ground to your phone</h2>
            <ol className="s-stages">
              {STAGES.map(({ title, lead, body }) => (
                <li key={title}>
                  <h3>{title}</h3>
                  <div>
                    <p className="s-stage-lead">{lead}</p>
                    <p>{body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="s-section s-deep">
          <div className="s-wrap">
            <div className="s-mid">
              <h2 className="s-h2">What the app does with all of it</h2>
              <p className="s-mid-note">
                A moisture number on its own isn&apos;t much help at six in the morning. The app&apos;s
                job is to turn it into something you can act on.
              </p>
            </div>
            <dl className="s-quad">
              {APP.map(([title, body]) => (
                <div key={title}><dt>{title}</dt><dd>{body}</dd></div>
              ))}
            </dl>
          </div>
        </section>

        <section id="kit" className="s-section">
          <div className="s-wrap s-kit">
            <div className="s-kit-copy">
              <h2 className="s-h2">$100 to start, then $5 a month</h2>
              <p>
                The starter kit is one sensor and one gateway, enough to try Soilify on the part of
                your farm that gives you the most trouble. If it earns its place, add sensors for
                $75 each. They all share the same gateway.
              </p>
              <p>
                The $5 a month covers the app: the daily watering call, text alerts, charts and
                photo checks. You pay nothing to reserve.
              </p>
              <Link href="/contact" className="s-btn">Reserve a kit</Link>
            </div>
            <table className="s-bill">
              <tbody>
                <tr><th scope="row">Sensor<span>Probe, solar panel, battery, radio and case</span></th><td>$75</td></tr>
                <tr><th scope="row">Gateway<span>Plugs into an outlet and joins your Wi-Fi</span></th><td>$25</td></tr>
                <tr className="s-bill-total"><th scope="row">Starter kit</th><td>$100</td></tr>
                <tr><th scope="row">App<span>Watering call, texts, charts and photo checks</span></th><td>$5 a month</td></tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="s-founder">
          <div className="s-founder-photo">
            <Image src="/site/node-on-bench.jpg" alt="Mohammed's hand holding a sensor over a workbench with a soldering iron, screwdrivers and tape" fill sizes="(max-width: 860px) 100vw, 50vw" />
          </div>
          <div className="s-founder-copy">
            <h2 className="s-h2">Built by one person, starting with a dead lawn</h2>
            <p>
              Mohammed Aamish Mansuri is a high school student in Folsom, California. His dad&apos;s
              lawn had died, so he built a sensor that could say when the soil was actually dry. They
              watered only when it needed it. The grass came back, and his dad cut the lawn&apos;s
              water use by about two-thirds.
            </p>
            <p>
              That was one backyard, not a study. But it raised an obvious question: if a cheap
              sensor could do that for a lawn, what could it do for someone whose income depends on
              the ground? He still designs the hardware, writes the firmware and builds the app
              himself.
            </p>
            <Link href="/founder" className="s-link">Read the whole story</Link>
          </div>
        </section>

        <section id="questions" className="s-section">
          <div className="s-wrap s-mid s-mid-top">
            <div>
              <h2 className="s-h2">Fair questions</h2>
              <p className="s-mid-note">
                Soilify is early. Kits are built in small batches and running in pilots around
                Sacramento, so here is what it can and can&apos;t do right now.
              </p>
            </div>
            <div className="s-faq">
              {QUESTIONS.map(([question, answer], i) => (
                <details key={question} open={i === 0}>
                  <summary>{question}</summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="s-close">
          <Image src="/site/scene/hero-still.jpg" alt="" fill sizes="100vw" />
          <div className="s-wrap">
            <h2>Put one in your worst spot and see what it tells you</h2>
            <p>
              Reserving is free and takes about a minute. If you farm near Sacramento, mention it,
              because that&apos;s where the pilots are.
            </p>
            <Link href="/contact" className="s-btn">Reserve a kit</Link>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
