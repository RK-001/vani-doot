import Link from "next/link";

export default function Home() {
  return (
    <section>
      <h1>Vani-Doot</h1>
      <p className="lead">
        Lost in an unfamiliar halt village? Ask in your own language and hear the latest camp or toilet information,
        confirmed by your Dindi leader or a volunteer.
      </p>
      <div className="tiles">
        <Link href="/pilgrim" className="tile"><strong>I am a pilgrim</strong><span>Find my Dindi or a toilet</span></Link>
        <Link href="/leader" className="tile"><strong>I am a Dindi leader</strong><span>Post where we have camped</span></Link>
        <Link href="/volunteer" className="tile"><strong>I am a volunteer</strong><span>Report toilet conditions</span></Link>
        <Link href="/operator" className="tile subtle"><strong>Demo operator</strong><span>Reset data, test expiry</span></Link>
      </div>
      <div className="card">
        <h2>How it works</h2>
        <ol>
          <li>The leader or volunteer <strong>speaks</strong> (using Wispr Flow) and an AI proposes the details.</li>
          <li>They <strong>check and confirm</strong>. Only confirmed information is ever shown to pilgrims.</li>
          <li>A pilgrim <strong>asks</strong> by voice or typing and hears the answer with who confirmed it and when.</li>
          <li>Information expires after 1 hour. If nothing is known, we say so and point to a human help point.</li>
        </ol>
      </div>
    </section>
  );
}
