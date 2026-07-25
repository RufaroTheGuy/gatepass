export function Barcode({ seed }: { seed: string }) {
  const bars: number[] = [];
  let s = 0;
  for (let i = 0; i < seed.length; i++) s += seed.charCodeAt(i);
  for (let i = 0; i < 14; i++) bars.push(((s * (i + 3)) % 3) + 1);

  return (
    <div className="flex items-center gap-[2px]" aria-hidden="true">
      {bars.map((w, i) => (
        <div key={i} style={{ width: w, height: 34, background: "rgba(0,0,0,0.55)" }} />
      ))}
    </div>
  );
}
