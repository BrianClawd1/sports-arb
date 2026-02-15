import { useEffect, useMemo, useState } from "react";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8787";

export function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [minEdge, setMinEdge] = useState(2);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/opportunities`);
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || "Request failed");
      setData(json);
    } catch (e) {
      setError(e.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, []);

  const filtered = useMemo(() => {
    return (data?.opportunities || []).filter((o) => o.edgePercent >= minEdge);
  }, [data, minEdge]);

  return (
    <main className="container">
      <h1>US Sports Arbitrage Scanner</h1>
      <p className="muted">Kalshi + Polymarket | refreshes every 30s</p>

      <div className="controls">
        <label>Min edge %</label>
        <input type="number" step="0.1" value={minEdge} onChange={(e) => setMinEdge(Number(e.target.value || 0))} />
        <button onClick={load}>Refresh now</button>
      </div>

      {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}

      {data?.sourceErrors && Object.keys(data.sourceErrors).length > 0 && (
        <p className="error">Source warnings: {Object.entries(data.sourceErrors).map(([k, v]) => `${k}: ${v}`).join(" | ")}</p>
      )}

      {data && (
        <p className="muted">
          Markets scanned: Kalshi {data.counts.kalshi} | Polymarket {data.counts.polymarket} | Opportunities {filtered.length}
        </p>
      )}

      <section className="grid">
        {filtered.map((o, idx) => (
          <article key={`${o.kalshi.id}-${o.polymarket.id}-${idx}`} className="card">
            <h3>{o.kalshi.title}</h3>
            <p><strong>Sport:</strong> {o.kalshi.sport || o.polymarket.sport || "UNKNOWN"}</p>
            <p><strong>Strategy:</strong> {o.pair}</p>
            <p><strong>Edge:</strong> {o.edgePercent}%</p>
            <p><strong>Total implied:</strong> {o.totalImplied}</p>
            <p className="muted">Kalshi: {o.kalshi.id} | Polymarket: {o.polymarket.id}</p>
          </article>
        ))}
      </section>
    </main>
  );
}
