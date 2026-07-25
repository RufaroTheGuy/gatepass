"use client";
import { useState } from "react";
import { signOut } from "next-auth/react";
import { C, ROLES, STATUS } from "@/lib/tokens";
import { VehicleRequest } from "@/db/schema";
import { Ticket } from "@/components/Ticket";
import { Button } from "@/components/Button";

type Role = "security" | "admin" | "ceo";

export function RequestsClient({
  initialRequests,
  user,
}: {
  initialRequests: VehicleRequest[];
  user: { name: string; role: Role };
}) {
  const [requests, setRequests] = useState(initialRequests);
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [error, setError] = useState("");
  const roleInfo = ROLES[user.role];

  const refresh = async () => {
    const res = await fetch("/api/requests");
    if (res.ok) setRequests(await res.json());
  };

  const onAct = async (id: string, action: "approve" | "reject" | "gateOut" | "gateIn", reason?: string) => {
    const res = await fetch(`/api/requests/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, reason }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setError(body.error || "That action could not be completed.");
      return;
    }
    setError("");
    await refresh();
  };

  const filtered = requests.filter((r) => {
    if (filter !== "all" && r.status !== filter) return false;
    if (q && !(r.plate + r.driver + r.destination).toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  const counts = requests.reduce<Record<string, number>>((acc, r) => {
    acc[r.status] = (acc[r.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="min-h-screen w-full" style={{ background: C.bg }}>
      <div className="px-4 sm:px-8 pt-5 sm:pt-6 pb-4" style={{ borderBottom: `1px solid ${C.line}` }}>
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 max-w-6xl mx-auto">
          <div>
            <div style={{ color: C.brandRed, fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, letterSpacing: "0.2em" }}>
              ▣ VEHICLE POOL
            </div>
            <h1 className="text-2xl sm:text-4xl font-semibold tracking-tight" style={{ fontFamily: "'Oswald', sans-serif", color: C.cream }}>
              GATEPASS
            </h1>
            <p className="text-xs sm:text-sm mt-1" style={{ color: "#9BA0A6" }}>
              Movement authorization for company vehicles — logged, timestamped, traceable.
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span
              className="text-[10px] uppercase tracking-wider px-2 py-1 rounded-full"
              style={{ background: roleInfo.color, color: C.cream, fontFamily: "'IBM Plex Mono', monospace" }}
            >
              {roleInfo.glyph} {roleInfo.label}
            </span>
            <span className="text-sm" style={{ color: C.cream }}>{user.name}</span>
            <Button variant="ghost" onClick={() => signOut({ callbackUrl: "/login" })}>
              Sign Out
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-3.5 sm:px-8 py-5 sm:py-6">
        {error && (
          <div className="text-xs mb-4 px-3 py-2 rounded-sm" style={{ background: "#3a2a26", color: "#e3a89a" }}>
            {error}
          </div>
        )}

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-5">
          <div className="flex gap-2 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap pb-1 sm:pb-0">
            {["all", "pending", "approved", "out", "returned", "rejected"].map((f) => {
              const active = filter === f;
              return (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className="shrink-0 text-[11px] uppercase tracking-wider px-3 py-1.5 rounded-full transition-colors duration-150"
                  style={{
                    fontFamily: "'IBM Plex Mono', monospace",
                    background: active ? C.brandRed : C.white,
                    color: active ? C.white : C.brandRed,
                    border: `1.5px solid ${C.brandRed}`,
                  }}
                >
                  {f === "all" ? "All" : STATUS[f as keyof typeof STATUS]?.label || f}{" "}
                  {f !== "all" ? `(${counts[f] || 0})` : `(${requests.length})`}
                </button>
              );
            })}
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search plate, driver, destination…"
              className="text-sm px-3 py-2 rounded-lg focus:outline-none focus-visible:ring-2 w-full sm:w-56"
              style={{ background: C.bgPanelRaised, color: C.cream, border: `1px solid ${C.line}` }}
            />
            {user.role === "admin" && (
              <Button variant="solid" onClick={() => setFormOpen(true)}>
                + New Request
              </Button>
            )}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-md p-8 text-center" style={{ background: C.bgPanel, border: `1px dashed ${C.line}`, color: "#9BA0A6" }}>
            <div className="text-sm">No passes match this filter.</div>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {filtered.map((r) => (
              <Ticket key={r.id} req={r} role={user.role} onAct={onAct} />
            ))}
          </div>
        )}
      </div>

      {formOpen && (
        <NewRequestModal
          onClose={() => setFormOpen(false)}
          onCreated={async () => {
            setFormOpen(false);
            await refresh();
          }}
        />
      )}
    </div>
  );
}

function NewRequestModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [plate, setPlate] = useState("");
  const [model, setModel] = useState("");
  const [driver, setDriver] = useState("");
  const [destination, setDestination] = useState("");
  const [purpose, setPurpose] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const inputStyle: React.CSSProperties = { background: C.cream, color: C.ink, border: `1px solid ${C.paperDark}` };
  const inputCls = "w-full rounded-lg px-3 py-2.5 text-sm focus:outline-none focus-visible:ring-2";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!plate || !driver || !destination || !purpose) {
      setError("Please complete all required fields.");
      return;
    }
    setSaving(true);
    const res = await fetch("/api/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plate, model, driver, destination, purpose }),
    });
    setSaving(false);
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setError(body.error || "Could not create the request.");
      return;
    }
    onCreated();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto" style={{ background: "rgba(0,0,0,0.6)" }}>
      <form onSubmit={submit} className="w-full max-w-md rounded-2xl p-4 sm:p-6 my-4 sm:my-8" style={{ background: C.paper, color: C.ink, boxShadow: "0 20px 50px rgba(0,0,0,0.4)" }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold tracking-tight" style={{ fontFamily: "'Oswald', sans-serif" }}>New Move Request</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="text-xl leading-none w-8 h-8 rounded-full flex items-center justify-center" style={{ color: C.brandRed }}>×</button>
        </div>

        {error && <div className="text-xs mb-3 px-2 py-1.5 rounded-sm" style={{ background: "#f2dfda", color: C.redDeep }}>{error}</div>}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-[11px] uppercase tracking-wider" style={{ color: C.inkFaint }}>Vehicle Reg *</label>
            <input className={inputCls} style={inputStyle} value={plate} onChange={(e) => setPlate(e.target.value)} placeholder="KDA 001B" />
          </div>
          <div>
            <label className="text-[11px] uppercase tracking-wider" style={{ color: C.inkFaint }}>Model</label>
            <input className={inputCls} style={inputStyle} value={model} onChange={(e) => setModel(e.target.value)} placeholder="Toyota Hilux" />
          </div>
          <div className="sm:col-span-2">
            <label className="text-[11px] uppercase tracking-wider" style={{ color: C.inkFaint }}>Driver *</label>
            <input className={inputCls} style={inputStyle} value={driver} onChange={(e) => setDriver(e.target.value)} placeholder="Driver full name" />
          </div>
          <div className="sm:col-span-2">
            <label className="text-[11px] uppercase tracking-wider" style={{ color: C.inkFaint }}>Destination *</label>
            <input className={inputCls} style={inputStyle} value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="Where the vehicle is going" />
          </div>
          <div className="sm:col-span-2">
            <label className="text-[11px] uppercase tracking-wider" style={{ color: C.inkFaint }}>Purpose *</label>
            <textarea className={inputCls} style={{ ...inputStyle, resize: "none" }} rows={2} value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="Reason for the move" />
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 mt-5">
          <Button type="button" variant="outline" className="w-full sm:w-auto" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="solid" className="w-full sm:w-auto" disabled={saving}>
            {saving ? "Submitting…" : "Submit for Approval"}
          </Button>
        </div>
      </form>
    </div>
  );
}
