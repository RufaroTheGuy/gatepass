"use client";
import { useState } from "react";
import { C, STATUS } from "@/lib/tokens";
import { VehicleRequest } from "@/db/schema";
import { Barcode } from "./Barcode";
import { Stamp } from "./Stamp";
import { Timeline } from "./Timeline";
import { Button } from "./Button";

type Role = "security" | "admin" | "ceo";

export function Ticket({
  req,
  role,
  onAct,
}: {
  req: VehicleRequest;
  role: Role;
  onAct: (id: string, action: "approve" | "reject" | "gateOut" | "gateIn", reason?: string) => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const stat = STATUS[req.status as keyof typeof STATUS];

  const act = async (action: "approve" | "reject" | "gateOut" | "gateIn") => {
    let reason: string | undefined;
    if (action === "reject") {
      reason = window.prompt("Reason for rejection (optional):") || "";
    }
    setBusy(true);
    try {
      await onAct(req.id, action, reason);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="relative flex rounded-xl overflow-hidden transition-shadow duration-200 hover:shadow-xl"
      style={{ background: C.paper, boxShadow: "0 6px 18px rgba(0,0,0,0.3)" }}
    >
      <div
        className="flex flex-col items-center justify-between py-3 sm:py-4 px-1.5 sm:px-2 shrink-0"
        style={{ width: 36, background: stat.color }}
      >
        <span
          style={{
            writingMode: "vertical-rl",
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: 9,
            letterSpacing: "0.13em",
            color: "rgba(0,0,0,0.6)",
            fontWeight: 600,
          }}
        >
          PASS · {req.id.slice(0, 7).toUpperCase()}
        </span>
        <Barcode seed={req.id + req.plate} />
      </div>
      <div className="flex-1 border-l" style={{ borderLeft: "1px dashed rgba(0,0,0,0.25)" }} />

      <div className="flex-1 min-w-0 p-3.5 sm:p-5 relative" style={{ color: C.ink }}>
        <Stamp status={req.status} />
        <div className="flex flex-wrap items-baseline justify-between gap-2 pr-16 sm:pr-24">
          <div className="text-xl sm:text-3xl font-bold tracking-tight break-all" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
            {req.plate}
          </div>
          <span
            className="text-[10px] sm:text-[11px] uppercase tracking-wider px-2 py-0.5 rounded-full"
            style={{ background: stat.color, color: C.cream, fontFamily: "'IBM Plex Mono', monospace" }}
          >
            {stat.label}
          </span>
        </div>
        <div className="text-sm mt-0.5" style={{ color: C.inkFaint }}>
          {req.model}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 text-sm">
          <div>
            <div className="text-[10px] uppercase tracking-wider" style={{ color: C.inkFaint }}>Driver</div>
            <div className="font-medium">{req.driver}</div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-wider" style={{ color: C.inkFaint }}>Destination</div>
            <div className="font-medium">{req.destination}</div>
          </div>
          <div className="col-span-2">
            <div className="text-[10px] uppercase tracking-wider" style={{ color: C.inkFaint }}>Purpose</div>
            <div className="font-medium">{req.purpose}</div>
          </div>
        </div>

        <Timeline req={req} />

        {req.status === "rejected" && req.rejectReason && (
          <div className="text-xs mt-2 italic" style={{ color: C.redDeep }}>
            Reason: {req.rejectReason}
          </div>
        )}

        <div className="flex flex-col sm:flex-row flex-wrap gap-2 mt-4">
          {role === "ceo" && req.status === "pending" && (
            <>
              <Button variant="solid" disabled={busy} className="w-full sm:w-auto" onClick={() => act("approve")}>
                ✓ Approve Move
              </Button>
              <Button variant="outline" disabled={busy} className="w-full sm:w-auto" onClick={() => act("reject")}>
                ✕ Reject
              </Button>
            </>
          )}
          {role === "security" && req.status === "approved" && (
            <Button variant="solid" disabled={busy} className="w-full sm:w-auto" onClick={() => act("gateOut")}>
              Log Gate Out
            </Button>
          )}
          {role === "security" && req.status === "out" && (
            <Button variant="dark" disabled={busy} className="w-full sm:w-auto" onClick={() => act("gateIn")}>
              Log Gate In
            </Button>
          )}
          {role === "security" && req.status === "pending" && (
            <span className="text-xs italic" style={{ color: C.inkFaint }}>
              Awaiting CEO authorization — hold vehicle at gate
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
