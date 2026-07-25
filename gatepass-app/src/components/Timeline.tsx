import { C, fmt } from "@/lib/tokens";
import { VehicleRequest } from "@/db/schema";

export function Timeline({ req }: { req: VehicleRequest }) {
  const rejected = req.status === "rejected";
  const stages = rejected
    ? [
        { key: "requested", label: "Requested", at: req.requestedAt, by: req.requestedByName, done: true },
        { key: "rejected", label: "Rejected", at: req.rejectedAt, by: req.rejectedByName, done: true, color: C.red },
      ]
    : [
        { key: "requested", label: "Requested", at: req.requestedAt, by: req.requestedByName, done: true },
        { key: "approved", label: "Approved", at: req.approvedAt, by: req.approvedByName, done: !!req.approvedAt },
        { key: "out", label: "Gate Out", at: req.gateOutAt, by: req.gateOutByName, done: !!req.gateOutAt },
        { key: "returned", label: "Gate In", at: req.gateInAt, by: req.gateInByName, done: !!req.gateInAt },
      ];

  return (
    <div className="grid grid-cols-2 gap-y-4 sm:flex sm:items-stretch sm:gap-0 mt-3">
      {stages.map((st, i) => (
        <div key={st.key} className="flex flex-col items-start relative pr-2 sm:flex-1">
          {i !== 0 && (
            <div
              className="hidden sm:block absolute top-[5px] right-full w-full"
              style={{
                borderTop: `1px dashed ${st.done ? (st as any).color || C.ink : "#c9c2ab"}`,
                opacity: st.done ? 0.6 : 0.5,
              }}
            />
          )}
          <div
            className="rounded-full"
            style={{
              width: 10,
              height: 10,
              background: st.done ? (st as any).color || C.ink : "transparent",
              border: `2px solid ${st.done ? (st as any).color || C.ink : "#c9c2ab"}`,
            }}
          />
          <div
            className="text-[10px] uppercase tracking-wider mt-1"
            style={{ fontFamily: "'IBM Plex Mono', monospace", color: st.done ? C.ink : "#a8a08a" }}
          >
            {st.label}
          </div>
          <div
            className="text-[9.5px] mt-0.5 leading-tight"
            style={{ fontFamily: "'IBM Plex Mono', monospace", color: C.inkFaint, minHeight: 26 }}
          >
            {st.at ? (
              <>
                {fmt(st.at)}
                <br />
                {st.by}
              </>
            ) : (
              "—"
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
