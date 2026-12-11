"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";

type Checkpoint = { id: string; location: string; status: string; note: string; timestamp: string };
type Shipment = { trackingCode: string; senderName: string; receiverName: string; receiverContact: string; productDescription: string; weight: string; originAddress: string; destinationAddress: string; status: string; estimatedDelivery: string; checkpoints: Checkpoint[] };

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export default function Home() {
  const [code, setCode] = useState("");
  const [shipment, setShipment] = useState<Shipment | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function search(value = code) {
    const clean = value.trim();
    if (!clean) return;
    setLoading(true); setError("");
    try {
      const response = await fetch(`/api/shipments/${encodeURIComponent(clean)}`, { cache: "no-store" });
      if (!response.ok) throw new Error("We couldn't find that tracking code.");
      setShipment(await response.json());
      window.history.replaceState(null, "", `/?tracking=${encodeURIComponent(clean)}`);
    } catch (err) {
      setShipment(null); setError(err instanceof Error ? err.message : "Unable to track shipment.");
    } finally { setLoading(false); }
  }

  function submit(event: FormEvent) { event.preventDefault(); search(); }

  useEffect(() => {
    const tracked = new URLSearchParams(window.location.search).get("tracking");
    if (tracked) { setCode(tracked); search(tracked); }
  }, []);

  useEffect(() => {
    if (!shipment) return;
    const interval = window.setInterval(() => search(shipment.trackingCode), 5000);
    return () => window.clearInterval(interval);
  }, [shipment?.trackingCode]);

  return (
    <main>
      <nav className="nav"><Link className="brand" href="/"><span className="brand-mark">SX</span><span>Secure<span>Xpress</span></span></Link></nav>
      <section className="hero"><div className="hero-glow" /><div className="hero-copy">
        <p className="eyebrow">FAST • SECURE • RELIABLE</p><h1>Track Your Package</h1>
        <p className="hero-subtitle">Enter your tracking number to get real-time shipment updates.</p>
        <form className="search-box" onSubmit={submit}><span className="search-icon">⌕</span><input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Enter tracking code (e.g. TRK-849201-NG)" /><button type="submit" disabled={loading}>{loading ? "Searching…" : "Track Package"}</button></form>
        {error && <p className="error">{error}</p>}
      </div></section>

      {shipment && <section className="tracking-shell">
        <div className="tracking-header"><div><p className="label">TRACKING NUMBER</p><h2>{shipment.trackingCode}</h2></div><div className="live-status"><span className="live-dot" /> Live updates</div></div>
        <div className="status-card"><div className="status-main"><span className="status-icon">✓</span><div><p>CURRENT STATUS</p><h3>{shipment.status}</h3></div></div><div className="delivery"><p>ESTIMATED DELIVERY</p><strong>{formatDate(shipment.estimatedDelivery).split(",")[0]}</strong></div></div>
        <div className="details-grid"><article className="detail-card"><p className="label">SHIPMENT DETAILS</p><dl>
          <div><dt>From</dt><dd>{shipment.originAddress}</dd></div><div><dt>To</dt><dd>{shipment.destinationAddress}</dd></div><div><dt>Package</dt><dd>{shipment.productDescription}</dd></div><div><dt>Weight</dt><dd>{shipment.weight}</dd></div><div><dt>Receiver</dt><dd>{shipment.receiverName} · {shipment.receiverContact}</dd></div>
        </dl></article>
        <article className="detail-card timeline-card"><p className="label">SHIPPING HISTORY</p><div className="timeline">{shipment.checkpoints.map((item, index) => <div className="timeline-item" key={item.id}><span className={index === 0 ? "timeline-dot active" : "timeline-dot"} /><div><div className="timeline-title"><h3>{item.status}</h3><time>{formatDate(item.timestamp)}</time></div><p className="location">● {item.location}</p><p>{item.note}</p></div></div>)}</div></article></div>
      </section>}
      <footer><span>Secure<span>Xpress</span></span><p>Fast, secure, and reliable shipping.</p></footer>
    </main>
  );
}
