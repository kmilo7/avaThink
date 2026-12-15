"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getSupabaseClient } from "@/lib/supabase";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [checkingSession, setCheckingSession] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function checkExistingSession() {
      try {
        const supabase = getSupabaseClient();
        const { data } = await supabase.auth.getSession();

        if (!active) {
          return;
        }

        if (data.session !== null) {
          router.replace("/");
          return;
        }

        setCheckingSession(false);
      } catch (err) {
        if (!active) {
          return;
        }

        const message =
          err instanceof Error
            ? err.message
            : "No se pudo conectar con Supabase.";
        setError(message);
        setCheckingSession(false);
      }
    }

    void checkExistingSession();

    return () => {
      active = false;
    };
  }, [router]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitting) {
      return;
    }

    const cleanEmail = email.trim();

    if (cleanEmail.length === 0 || password.length === 0) {
      setError("Ingresa tu correo y contraseña.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const supabase = getSupabaseClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (signInError) {
        setError("Correo o contraseña incorrectos.");
        setSubmitting(false);
        return;
      }

      router.replace("/");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "No se pudo iniciar sesión.";
      setError(message);
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-full items-center justify-center bg-bg px-4 py-8">
      <section className="w-full max-w-md border border-line bg-panel p-6">
        <p className="text-xs tracking-[0.25em] text-meme-fg">[ ADMIN_AUTH ]</p>
        <h1 className="mt-2 text-xl text-strong">avaThink · Admin</h1>

        {checkingSession ? (
          <p className="mt-6 text-xs text-fg">verificando sesión...</p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs tracking-[0.15em] text-fg"
              >
                CORREO
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                disabled={submitting}
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                }}
                className="mt-2 w-full border border-line bg-bg px-3 py-2 text-sm text-strong outline-none focus:border-meme disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs tracking-[0.15em] text-fg"
              >
                CONTRASEÑA
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                disabled={submitting}
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                }}
                className="mt-2 w-full border border-line bg-bg px-3 py-2 text-sm text-strong outline-none focus:border-meme disabled:opacity-60"
              />
            </div>

            {error ? (
              <p
                role="alert"
                className="border border-danger bg-bg px-3 py-2 text-xs text-danger"
              >
                {error}
              </p>
            ) : null}

            <div className="flex items-center justify-between gap-3 pt-2">
              <Link
                href="/"
                className="border border-line px-3 py-2 text-xs tracking-[0.15em] text-fg hover:border-fg"
              >
                VOLVER
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="border border-meme bg-meme px-4 py-2 text-xs tracking-[0.15em] text-strong disabled:opacity-40"
              >
                {submitting ? "ENTRANDO..." : "ENTRAR"}
              </button>
            </div>
          </form>
        )}
      </section>
    </main>
  );
}
