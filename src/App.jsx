import { useMemo, useRef, useState } from "react";
import { ShieldCheck, FileSearch, UploadCloud, Copy, Download, CheckCircle2, AlertTriangle, Trash2, Fingerprint } from "lucide-react";
import "./styles.css";

const HISTORY_KEY = "truth-trace-history-v1";
const readHistory = () => {
  try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]").slice(0, 8); }
  catch { return []; }
};
const formatBytes = (n) => n < 1024 ? n + " B" : n < 1048576 ? (n / 1024).toFixed(1) + " KB" : (n / 1048576).toFixed(2) + " MB";
const toHex = (buffer) => Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, "0")).join("");

export default function App() {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [digest, setDigest] = useState("");
  const [expected, setExpected] = useState("");
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [history, setHistory] = useState(readHistory);
  const [busy, setBusy] = useState(false);
  const canVerify = /^[a-fA-F0-9]{64}$/.test(expected.trim());

  async function inspect(selected) {
    if (!selected) return;
    if (selected.size > 100 * 1024 * 1024) {
      setError("Choose a file smaller than 100 MB.");
      return;
    }
    setError(""); setFile(selected); setDigest(""); setStatus("idle"); setBusy(true);
    try {
      if (!globalThis.crypto?.subtle) throw new Error("Secure browser crypto is unavailable. Open this site on HTTPS or localhost.");
      const bytes = await selected.arrayBuffer();
      const hash = toHex(await crypto.subtle.digest("SHA-256", bytes));
      setDigest(hash);
      const record = { name: selected.name, size: selected.size, type: selected.type || "unknown", lastModified: selected.lastModified, sha256: hash, createdAt: new Date().toISOString() };
      setHistory((previous) => {
        const next = [record, ...previous.filter((item) => item.sha256 !== hash)].slice(0, 8);
        try { localStorage.setItem(HISTORY_KEY, JSON.stringify(next)); } catch { /* storage is optional */ }
        return next;
      });
    } catch (e) { setError(e.message || "Could not read this file."); }
    finally { setBusy(false); }
  }

  const verification = useMemo(() => {
    if (!digest || !canVerify) return "idle";
    return digest.toLowerCase() === expected.trim().toLowerCase() ? "match" : "mismatch";
  }, [digest, expected, canVerify]);

  async function copy(value) {
    try { await navigator.clipboard.writeText(value); setStatus("copied"); }
    catch { setError("Clipboard access was blocked. Select and copy the hash manually."); }
  }
  function downloadReport() {
    if (!file || !digest) return;
    const report = { schema: "truth-trace-file-fingerprint/v1", algorithm: "SHA-256", file: { name: file.name, size_bytes: file.size, mime_type: file.type || null, last_modified: new Date(file.lastModified).toISOString() }, fingerprint: digest, generated_at: new Date().toISOString(), note: "A matching SHA-256 fingerprint indicates byte-for-byte equality with the compared file. This local report is not a digital signature, trusted timestamp, or proof of origin." };
    const url = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], { type: "application/json" }));
    const a = document.createElement("a"); a.href = url; a.download = file.name + ".fingerprint.json"; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function clearHistory() {
    setHistory([]);
    try { localStorage.removeItem(HISTORY_KEY); } catch { /* storage is optional */ }
  }

  return <main className="shell">
    <header className="topbar"><a className="brand" href="#"><span className="brand-icon"><ShieldCheck size={22}/></span> Truth Trace</a><span className="local-pill"> <span/> Runs in your browser</span></header>
    <section className="hero"><p className="eyebrow">DOCUMENT INTEGRITY WORKBENCH</p><h1>Know when a file<br/><em>has changed.</em></h1><p className="hero-copy">Create a SHA-256 fingerprint for any document, then compare another copy against it. Your files stay on your device.</p></section>
    <section className="workspace">
      <div className="panel main-panel">
        <div className="panel-heading"><div><p className="step">01 / FINGERPRINT</p><h2>Inspect a document</h2></div><Fingerprint size={22}/></div>
        <input ref={inputRef} type="file" className="visually-hidden" onChange={(e) => inspect(e.target.files?.[0])}/>
        <button className="dropzone" onClick={() => inputRef.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => {e.preventDefault(); inspect(e.dataTransfer.files?.[0]);}}>
          <UploadCloud size={28}/><strong>{file ? file.name : "Choose a file or drop it here"}</strong><span>{file ? formatBytes(file.size) + " · " + (file.type || "Unknown type") : "Any file type · processed locally · no upload"}</span>
        </button>
        {busy && <p className="notice">Calculating SHA-256…</p>}
        {error && <p className="error" role="alert"><AlertTriangle size={16}/>{error}</p>}
        {digest && <div className="result"><div className="result-title"><span><CheckCircle2 size={17}/> SHA-256 fingerprint</span><button className="icon-button" onClick={() => copy(digest)} aria-label="Copy fingerprint"><Copy size={16}/></button></div><code className="hash">{digest}</code><button className="secondary full" onClick={downloadReport}><Download size={16}/> Download evidence report</button></div>}
        <div className="divider"/>
        <div className="panel-heading verify-heading"><div><p className="step">02 / VERIFY</p><h2>Compare a known fingerprint</h2></div><FileSearch size={22}/></div>
        <label htmlFor="expected">Expected SHA-256 hash</label><input id="expected" className="hash-input" value={expected} onChange={(e) => setExpected(e.target.value)} placeholder="Paste a 64-character SHA-256 hash"/>
        {verification === "match" && <p className="success" role="status"><CheckCircle2 size={17}/> MATCH — the selected file has the same SHA-256 fingerprint.</p>}
        {verification === "mismatch" && <p className="error" role="status"><AlertTriangle size={17}/> MISMATCH — the fingerprints differ. The file is not byte-for-byte identical.</p>}
        {!canVerify && expected && <p className="hint">Enter exactly 64 hexadecimal characters.</p>}
        {!digest && <p className="hint">Choose a file above to calculate its fingerprint before comparing.</p>}
      </div>
      <aside className="panel side-panel"><p className="step">RECENT CHECKS</p><div className="history-title"><h2>Local history</h2><button className="text-button" onClick={clearHistory} disabled={!history.length}><Trash2 size={14}/> Clear</button></div>
        {!history.length ? <p className="empty">Your recent fingerprints will appear here. History is stored only in this browser.</p> : <ul className="history">{history.map((item) => <li key={item.sha256}><strong title={item.name}>{item.name}</strong><span>{formatBytes(item.size)} · {new Date(item.createdAt).toLocaleDateString()}</span><code>{item.sha256.slice(0, 18)}…</code><button className="text-button" onClick={() => {setExpected(item.sha256); window.scrollTo({top:0,behavior:"smooth"});}}>Use hash</button></li>)}</ul>}
      </aside>
    </section>
    <section className="explainer"><h2>What this proves — and what it doesn't</h2><div className="explain-grid"><div><strong>What a match means</strong><p>The two files have identical bytes with an overwhelmingly strong SHA-256 fingerprint match.</p></div><div><strong>What it cannot prove</strong><p>A hash alone does not prove who created a file, when it existed, or whether its original source was trustworthy.</p></div></div></section>
    <footer>TRUTH TRACE <span>Privacy-first file integrity · SHA-256 · Client-side processing</span></footer>
  </main>;
}
