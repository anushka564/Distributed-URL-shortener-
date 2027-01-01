"use client";

import { FormEvent, useState } from "react";

type CreatedLink = { shortUrl: string; destination: string; code: string };

export default function Home() {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState<CreatedLink | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  async function createLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);
    try {
      const response = await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Could not shorten this link.");
      setResult(payload as CreatedLink);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not reach the link service.");
    } finally {
      setLoading(false);
    }
  }

  async function copyLink() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.shortUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError("Clipboard access was blocked. Select and copy the link instead.");
    }
  }

  return (
    <main className="page-shell">
      <nav className="top-nav"><a className="wordmark" href="/"><span className="mark">r</span>relay</a><span className="nav-note">Short links, with room to grow.</span><a className="nav-github" href="https://github.com" target="_blank" rel="noreferrer">Built for the open web <span>↗</span></a></nav>
      <section className="hero">
        <div className="hero-copy"><div className="eyebrow"><i />A BETTER WAY TO SHARE</div><h1>Long links.<br /><em>Short story.</em></h1><p className="intro">Make a link that’s easier to share, easier to remember, and ready to go wherever your people are.</p></div>
        <div className="form-card"><div className="card-caption"><span className="link-icon">↗</span><span>CREATE A SHORT LINK</span><span className="secure-pill"><i />READY</span></div><form onSubmit={createLink}><label htmlFor="destination">Paste your long link</label><div className="input-wrap"><span>↗</span><input id="destination" type="url" placeholder="https://example.com/your-very-long-link" value={url} onChange={(event) => setUrl(event.target.value)} required maxLength={2048} autoComplete="url" /></div><button className="submit-button" type="submit" disabled={loading}>{loading ? "Making your link…" : "Make it shorter"}<span>{loading ? "↻" : "↗"}</span></button></form>{error && <p className="message error" role="alert">{error}</p>}{result && <div className="result-card" aria-live="polite"><div><span className="result-label">YOUR SHORT LINK</span><a href={result.shortUrl} target="_blank" rel="noreferrer">{result.shortUrl}</a><small title={result.destination}>{result.destination}</small></div><button type="button" onClick={copyLink}>{copied ? "Copied ✓" : "Copy link"}</button></div>}<div className="card-foot"><span>Free to use</span><i />No account needed<i />Links don’t expire</div></div>
      </section>
      <section className="how-row"><div className="how-intro"><span className="small-label">THREE STEPS, ONE GOOD LINK</span><h2>Share the important part.</h2><p>Relay keeps the useful destination and gets the clutter out of the way.</p></div><div className="step"><span className="step-number">01</span><span className="step-icon">⌁</span><h3>Drop in a link</h3><p>Paste any valid web address. We’ll take care of the rest.</p></div><div className="step"><span className="step-number">02</span><span className="step-icon">↗</span><h3>Get a short one</h3><p>A compact link is created and stored safely for you.</p></div><div className="step"><span className="step-number">03</span><span className="step-icon">◎</span><h3>Send it anywhere</h3><p>Every visit goes straight to the destination you chose.</p></div></section>
      <footer><a className="wordmark footer-brand" href="/"><span className="mark">r</span>relay</a><span>Made to make sharing a little easier.</span><span className="footer-status"><i />Link service online</span></footer>
    </main>
  );
}
