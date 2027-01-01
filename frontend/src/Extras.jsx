import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL;

export async function api(path, method = "GET", body) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}`, "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}

function useApi(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const load = () => api(path).then((d) => { setData(d); setError(""); }).catch((e) => setError(e.message));
  useEffect(() => { load(); }, [path]);
  return { data, error, load };
}

export function ImpactStats() {
  const { data, error, load } = useApi("/impact/platform");
  if (!data) return <p>{error || "Loading impact..."}</p>;
  const s = data.stats;
  return (
    <div>
      <h2>Platform Impact</h2>
      <p>Donations: {s.totalDonations} · Completed: {s.completedDonations} · Meals shared: {s.mealsShared} · Donors: {s.donors} · NGOs: {s.ngos} · Successful pickups: {s.successfulPickups}</p>
      <button onClick={load}>Refresh impact</button>
    </div>
  );
}

export function NgoMatches({ donationId }) {
  const [matches, setMatches] = useState(null);
  const [error, setError] = useState("");
  const show = () => api(`/matching/${donationId}`).then((d) => setMatches(d.matches)).catch((e) => setError(e.message));
  return (
    <div>
      <button onClick={show}>Find matching NGOs</button>
      {error && <p>{error}</p>}
      {matches?.length === 0 && <p>No suitable NGOs right now.</p>}
      {matches?.map((m, i) => <p key={m.ngo._id}><strong>{i + 1}. {m.ngo.name}</strong>: {m.reason}</p>)}
    </div>
  );
}

export function ReportFood({ donationId }) {
  const { data, error, load } = useApi("/complaints/mine");
  const [text, setText] = useState("");
  const [failed, setFailed] = useState("");
  const mine = data?.complaints.find((c) => c.donation === donationId);
  if (mine) return <p>Report: <strong>{mine.status}</strong> {mine.adminRemarks}</p>;
  const send = () => api("/complaints", "POST", { donationId, reason: "Unsafe or spoiled food", description: text })
    .then(load).catch((e) => setFailed(e.message));
  return (
    <div>
      <input placeholder="What was wrong?" value={text} onChange={(e) => setText(e.target.value)} />
      <button disabled={!text.trim()} onClick={send}>Report unsafe food</button>
      {(failed || error) && <p>{failed || error}</p>}
    </div>
  );
}

export function AdminPanels() {
  const complaints = useApi("/complaints");
  const monitor = useApi("/impact/monitor");
  const [failed, setFailed] = useState("");
  const update = (id, status) => {
    const adminRemarks = window.prompt("Admin remarks:");
    if (adminRemarks === null) return;
    api(`/complaints/${id}`, "PATCH", { status, adminRemarks }).then(complaints.load).catch((e) => setFailed(e.message));
  };
  return (
    <div>
      <ImpactStats />
      <h2>Complaints</h2>
      <p>{failed || complaints.error}</p>
      {complaints.data?.complaints.length === 0 && <p>No complaints.</p>}
      {complaints.data?.complaints.map((c) => (
        <div className="application-card" key={c._id}>
          <div>
            <h3>{c.donation?.foodName || "Donation"}: {c.status}</h3>
            <p>{c.ngo?.name}: {c.description || c.reason}</p>
            <p>{c.adminRemarks}</p>
          </div>
          {["pending", "reviewed"].includes(c.status) && (
            <div className="application-actions">
              {["reviewed", "resolved", "rejected"].map((s) => <button key={s} onClick={() => update(c._id, s)}>Mark {s}</button>)}
            </div>
          )}
        </div>
      ))}
      <h2>Recent donations</h2>
      <p>{monitor.error}</p>
      {monitor.data?.donations.length === 0 && <p>No donations yet.</p>}
      {monitor.data?.donations.map((d) => <p key={d._id}>{d.foodName} · {d.donor?.name} · {d.status}</p>)}
      <h2>Recent pickups</h2>
      {monitor.data?.pickups.length === 0 && <p>No pickups yet.</p>}
      {monitor.data?.pickups.map((p) => <p key={p._id}>{p.donation?.foodName} · {p.ngo?.name} · {p.status}</p>)}
    </div>
  );
}
