"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { C } from "@/lib/tokens";
import { Button } from "@/components/Button";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await signIn("credentials", { email, password, redirect: false });
    setLoading(false);
    if (res?.error) {
      setError("Invalid email or password.");
      return;
    }
    router.push("/dashboard");
    router.refresh();
  };

  const inputStyle: React.CSSProperties = {
    background: C.cream,
    color: C.ink,
    border: `1px solid ${C.paperDark}`,
  };

  return (
    <form
      onSubmit={submit}
      className="w-full max-w-sm rounded-2xl p-6"
      style={{ background: C.paper, color: C.ink, boxShadow: "0 20px 50px rgba(0,0,0,0.4)" }}
    >
      <div style={{ color: C.brandRed, fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, letterSpacing: "0.2em" }}>
        ▣ VEHICLE POOL
      </div>
      <h1 className="text-3xl font-semibold tracking-tight mb-1" style={{ fontFamily: "'Oswald', sans-serif" }}>
        GATEPASS
      </h1>
      <p className="text-xs mb-5" style={{ color: C.inkFaint }}>
        Sign in with your company account.
      </p>

      {error && (
        <div className="text-xs mb-3 px-2 py-1.5 rounded-sm" style={{ background: "#f2dfda", color: C.redDeep }}>
          {error}
        </div>
      )}

      <label className="text-[11px] uppercase tracking-wider" style={{ color: C.inkFaint }}>Email</label>
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="w-full rounded-lg px-3 py-2.5 text-sm mb-3 mt-1 focus:outline-none focus-visible:ring-2"
        style={inputStyle}
        placeholder="you@company.com"
      />

      <label className="text-[11px] uppercase tracking-wider" style={{ color: C.inkFaint }}>Password</label>
      <input
        type="password"
        required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="w-full rounded-lg px-3 py-2.5 text-sm mb-5 mt-1 focus:outline-none focus-visible:ring-2"
        style={inputStyle}
        placeholder="••••••••"
      />

      <Button type="submit" variant="solid" className="w-full" disabled={loading}>
        {loading ? "Signing in…" : "Sign In"}
      </Button>
    </form>
  );
}
