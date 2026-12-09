"use client";
import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
export function Account({
  mode,
  email,
}: {
  mode: "exit" | "login" | "settings";
  email?: string;
}) {
  const [message, set] = useState(""),
    [busy, wait] = useState(false);
  const login = mode === "login";
  async function act(action: string, form = new FormData()) {
    const db = createSupabaseBrowserClient();
    if (!db) return set("Supabase sign-in has not been configured.");
    wait(true);
    set("");
    try {
      const next = location.origin + "/auth/callback?next=/studio";
      const address = String(form.get("email") || "").trim(),
        password = String(form.get("password") || "");
      if (action === "google") {
        const { error } = await db.auth.signInWithOAuth({
          provider: "google",
          options: { redirectTo: next },
        });
        if (error) throw error;
        return;
      }
      if (action === "exit") {
        const { error } = await db.auth.signOut();
        if (error) throw error;
      } else if (login) {
        const { error } = await db.auth.signInWithPassword({
          email: address,
          password,
        });
        if (error) throw error;
      } else {
        if (action === "password" && password !== form.get("confirm"))
          return set("Passwords do not match.");
        const { error } = await db.auth.updateUser(
          action === "email" ? { email: address } : { password },
          { emailRedirectTo: next },
        );
        if (error) throw error;
        return set(
          action === "email"
            ? "Check your old and new inboxes to confirm the change."
            : "Password updated.",
        );
      }
      window.location.replace("/studio");
    } catch (e) {
      set(e instanceof Error ? e.message : "Please try again.");
    } finally {
      wait(false);
    }
  }
  if (mode === "exit")
    return (
      <div>
        <button onClick={() => act("exit")}>Sign out</button>
        {message}
      </div>
    );
  return (
    <div className={login ? "studio-login" : "panel narrow"}>
      {!login && <h2>Account</h2>}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void act("email", new FormData(e.currentTarget));
        }}
      >
        <label>
          Email address
          <input
            name="email"
            type="email"
            autoComplete="email"
            defaultValue={email}
            required
          />
        </label>
        {login && (
          <label>
            Password
            <input
              name="password"
              autoComplete="current-password"
              type="password"
              required
            />
          </label>
        )}
        <button
          className={login ? "studio-primary" : undefined}
          disabled={busy}
        >
          {login ? "Sign in with email" : "Change email"}
        </button>
      </form>
      {login ? (
        <>
          <div className="studio-divider">
            <span>or</span>
          </div>
          <button
            className="studio-google"
            disabled={busy}
            onClick={() => act("google")}
          >
            Continue with Google
          </button>
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void act("password", new FormData(e.currentTarget));
            e.currentTarget.reset();
          }}
        >
          <label>
            New password
            <input
              type="password"
              name="password"
              required
              autoComplete="new-password"
              minLength={12}
            />
          </label>
          <label>
            Confirm password
            <input
              type="password"
              name="confirm"
              required
              autoComplete="new-password"
            />
          </label>
          <button disabled={busy}>Update password</button>
        </form>
      )}
      <p role="status">{message}</p>
    </div>
  );
}
export function Remove({ id, title }: { id: string; title: string }) {
  return (
    <button
      className="remove"
      onClick={async () => {
        if (!confirm("Permanently delete “" + title + "”?")) return;
        const r = await fetch("/api/admin/teachings/" + id, {
          method: "DELETE",
        }).catch(() => null);
        if (r?.ok) location.reload();
        else alert("Delete failed. Please try again.");
      }}
    >
      Delete
    </button>
  );
}
