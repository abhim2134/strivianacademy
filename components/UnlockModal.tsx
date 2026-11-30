"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { installPrompt, type Skill } from "@/lib/skills";
import { SOCIALS } from "@/lib/socials";

type State =
  | { kind: "form" }
  | { kind: "loading" }
  | { kind: "success"; recipient: string; emailSent: boolean }
  | { kind: "error"; message: string };

export default function UnlockModal({
  skill,
  onClose,
}: {
  skill: Skill;
  onClose: () => void;
}) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<State>({ kind: "form" });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setState({ kind: "loading" });
    try {
      const res = await fetch("/api/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), skillId: skill.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setState({
          kind: "error",
          message: data?.error ?? "Something went wrong.",
        });
        return;
      }
      setState({
        kind: "success",
        recipient:
          typeof data.recipient === "string" ? data.recipient : email.trim(),
        emailSent: Boolean(data.emailSent),
      });
    } catch {
      setState({ kind: "error", message: "Network error. Try again." });
    }
  }

  return (
    <div
      className="sx-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="unlock-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sx-modal">
        <div className="sx-modal-bar">
          <span
            className="sx-term-dot"
            style={{ background: "var(--neon-1)" }}
          />
          <span
            className="sx-term-dot"
            style={{ background: "var(--neon-2)" }}
          />
          <span
            className="sx-term-dot"
            style={{ background: "var(--neon-3)" }}
          />
          <span style={{ marginLeft: 8 }}>unlock · {skill.id}</span>
          <button
            onClick={onClose}
            aria-label="Close"
            className="sx-modal-close"
          >
            ✕
          </button>
        </div>

        <div className="sx-modal-body">
          {state.kind !== "success" && (
            <>
              <div className="sx-modal-kicker">▸ enter email to unlock</div>
              <h2 id="unlock-title" className="sx-modal-title">
                {skill.title}
              </h2>
              <p className="sx-modal-sub">
                Drop your email and I&apos;ll send you a download link.
              </p>

              <form onSubmit={submit} className="sx-modal-form">
                <label htmlFor="email" style={{ display: "none" }}>
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  autoFocus
                  disabled={state.kind === "loading"}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="sx-modal-input"
                />
                <button
                  type="submit"
                  disabled={state.kind === "loading"}
                  className="sx-modal-submit"
                >
                  {state.kind === "loading"
                    ? "Sending…"
                    : "Send me the skill →"}
                </button>
                {state.kind === "error" && (
                  <p className="sx-modal-error">{state.message}</p>
                )}
              </form>

              <p className="sx-modal-foot">
                {"// by submitting, you accept our "}
                <Link
                  href="/terms"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: "var(--neon-1)", textDecoration: "underline", textUnderlineOffset: 3 }}
                >
                  terms
                </Link>
                {" and join the list. Unsubscribe anytime — link in every email."}
              </p>
            </>
          )}

          {state.kind === "success" && (
            <>
              <div className="sx-modal-success-icon">✓</div>
              <h2 className="sx-modal-title">
                {state.emailSent ? "Check your inbox." : "Almost there."}
              </h2>
              <p className="sx-modal-sub">
                {state.emailSent ? (
                  <>
                    I sent{" "}
                    <span className="sx-mono" style={{ color: "var(--ink)" }}>
                      {state.recipient}
                    </span>{" "}
                    a download link.
                  </>
                ) : (
                  <>
                    You&apos;re on the list, but the email didn&apos;t go out.
                    Try again in a minute, or email abhi@amullapudi.com.
                  </>
                )}
              </p>

              <div
                style={{
                  marginTop: 20,
                  border: "1px solid var(--line)",
                  background: "var(--bg)",
                  padding: "16px 18px",
                }}
              >
                <div
                  className="sx-mono"
                  style={{
                    fontSize: 10.5,
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    color: "var(--ink-dim)",
                    marginBottom: 10,
                  }}
                >
                  once you have it
                </div>
                <p
                  style={{
                    margin: 0,
                    color: "var(--ink)",
                    fontSize: 14,
                    lineHeight: 1.55,
                  }}
                >
                  Once the zip downloads, open Claude Code (Mac, Windows or
                  Linux) and paste this. Saved it somewhere else? Just say where:
                </p>
                <pre className="sx-modal-code">{installPrompt(skill)}</pre>
                <p
                  style={{
                    margin: "10px 0 0",
                    color: "var(--ink-dim)",
                    fontSize: 12,
                    lineHeight: 1.55,
                  }}
                >
                  Claude unzips it, installs the skill and runs it. It checks
                  your computer first and asks before installing anything.
                </p>
              </div>

              <div
                style={{
                  marginTop: 14,
                  border: "1px solid var(--line)",
                  padding: "14px 18px",
                }}
              >
                <p
                  style={{
                    margin: "0 0 10px",
                    color: "var(--ink)",
                    fontSize: 14,
                    lineHeight: 1.5,
                  }}
                >
                  The next free skill drops on my socials first. Follow{" "}
                  <span className="sx-mono">@abhibuilds1</span> so you catch it.
                </p>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {SOCIALS.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="sx-mono"
                      style={{
                        border: "1px solid var(--line-strong)",
                        color: "var(--ink)",
                        padding: "8px 12px",
                        fontSize: 12,
                        letterSpacing: "0.06em",
                        textDecoration: "none",
                      }}
                    >
                      {s.label} →
                    </a>
                  ))}
                </div>
              </div>

              <p className="sx-modal-foot">
                {"// didn't arrive in 2 min? check spam, or DM @abhibuilds1."}
              </p>

              <button
                onClick={onClose}
                style={{
                  marginTop: 14,
                  width: "100%",
                  background: "transparent",
                  border: "1px solid var(--line-strong)",
                  color: "var(--ink-dim)",
                  padding: "12px",
                  fontFamily: "var(--font-mono), monospace",
                  fontSize: 12,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  cursor: "pointer",
                }}
              >
                Close
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
