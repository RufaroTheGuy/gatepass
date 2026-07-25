export const C = {
  bg: "#1B1F24",
  bgPanel: "#20262C",
  bgPanelRaised: "#262D34",
  line: "#3A4046",
  paper: "#F3EFE4",
  paperDark: "#E7E0CC",
  ink: "#242320",
  inkFaint: "#6b6558",
  amber: "#E3A23C",
  blue: "#5B7B98",
  plum: "#6E5A8C",
  green: "#4C7A5D",
  red: "#B0473A",
  redDeep: "#833129",
  cream: "#F9F7F0",
  brandRed: "#E0362D",
  brandRedDeep: "#B72A22",
  white: "#FFFFFF",
} as const;

export const ROLES = {
  security: { label: "Security", sub: "Gatehouse", color: C.blue, glyph: "◈" },
  admin: { label: "Administration", sub: "Fleet Office", color: C.amber, glyph: "▤" },
  ceo: { label: "Chief Executive", sub: "Executive Office", color: C.plum, glyph: "★" },
} as const;

export const STATUS = {
  pending: { label: "Pending Review", color: C.amber },
  approved: { label: "Approved", color: C.green },
  rejected: { label: "Rejected", color: C.red },
  out: { label: "Off Premises", color: C.blue },
  returned: { label: "Returned", color: C.inkFaint },
} as const;

export function fmt(ts: string | Date | null) {
  if (!ts) return null;
  const d = new Date(ts);
  return d.toLocaleString(undefined, {
    month: "short",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
