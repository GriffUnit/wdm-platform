"use client";
import { useState } from "react";
type Bank = {
  ref: string;
  bank: string;
  account: string;
  amount: string;
  expires?: string;
};
export function DonationPanel() {
  const [amount, choose] = useState("50"),
    [method, pick] = useState("momo"),
    [busy, wait] = useState(false),
    [note, say] = useState(""),
    [bank, show] = useState<Bank | null>(null);
  return (
    <div className="giving-panel rounded-3xl border border-line bg-card p-6 shadow-xl">
      <p className="eyebrow">One-time gift · Ghana cedis</p>
      <h2 className="font-display text-3xl mt-2">Support the ministry</h2>
      {bank ? (
        <section aria-live="polite">
          <h3 className="font-display text-2xl mt-6">Pay by bank transfer</h3>
          <p>Transfer exactly GH₵{bank.amount} using your bank app.</p>
          <dl className="my-5">
            <dt>Receiving bank</dt>
            <dd>
              <strong>{bank.bank}</strong>
            </dd>
            <dt>Account number</dt>
            <dd>
              <strong>{bank.account}</strong>
            </dd>
            {bank.expires && (
              <>
                <dt>Provider expiry</dt>
                <dd>{bank.expires}</dd>
              </>
            )}
          </dl>
          <a className="btn-primary" href={"/donate/result?ref=" + bank.ref}>
            Check payment status
          </a>
        </section>
      ) : (
        <form
          className="mt-5 grid gap-4"
          onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            wait(true);
            say("");
            try {
              const r = await fetch("/api/giving/start", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  email: f.get("email"),
                  pesewas: Math.round(Number(amount) * 100),
                  method,
                }),
              });
              const d = await r.json();
              if (!r.ok) throw Error(d.error);
              if (d.url) window.location.assign(d.url);
              else show(d);
            } catch (e) {
              say(e instanceof Error ? e.message : "Unable to connect.");
            } finally {
              wait(false);
            }
          }}
        >
          <div className="flex flex-wrap gap-2">
            {[25, 50, 100, 250].map((n) => (
              <button
                className="btn-secondary"
                type="button"
                aria-pressed={Number(amount) === n}
                key={n}
                onClick={() => choose(String(n))}
              >
                GH₵{n}
              </button>
            ))}
          </div>
          <label>
            Gift amount (GHS)
            <input
              className="form-control"
              type="number"
              min="1"
              max="1000000"
              step=".01"
              required
              value={amount}
              onChange={(e) => choose(e.target.value)}
            />
          </label>
          <label>
            Email address
            <input
              className="form-control"
              name="email"
              type="email"
              autoComplete="email"
              required
            />
          </label>
          <label>
            Payment method
            <select
              className="form-control"
              value={method}
              onChange={(e) => pick(e.target.value)}
            >
              <option value="momo">Ghana mobile money</option>
              <option value="bank">Bank transfer</option>
            </select>
          </label>
          <p className="text-sm text-muted">
            {method === "momo"
              ? "Select your supported network and authorise the payment through Flutterwave."
              : "Receive bank details for this gift, then transfer from your own bank account."}
          </p>
          <button className="btn-primary" disabled={busy}>
            {busy
              ? "Connecting…"
              : method === "momo"
                ? "Continue to mobile money"
                : "Get bank transfer details"}
          </button>
          <p role="status">{note}</p>
        </form>
      )}
    </div>
  );
}
