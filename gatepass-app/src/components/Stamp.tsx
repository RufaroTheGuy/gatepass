import { C } from "@/lib/tokens";

export function Stamp({ status }: { status: string }) {
  if (status !== "approved" && status !== "rejected") return null;
  const approved = status === "approved";
  return (
    <div
      className="absolute select-none pointer-events-none"
      style={{
        top: 12,
        right: 12,
        transform: "rotate(-11deg)",
        border: `3px solid ${approved ? C.green : C.red}`,
        color: approved ? C.green : C.red,
        borderRadius: 6,
        padding: "2px 8px",
        fontFamily: "'IBM Plex Mono', monospace",
        fontWeight: 700,
        fontSize: "clamp(10px, 3vw, 13px)",
        letterSpacing: "0.1em",
        opacity: 0.85,
        mixBlendMode: "multiply",
      }}
    >
      {approved ? "AUTHORIZED" : "DENIED"}
    </div>
  );
}
