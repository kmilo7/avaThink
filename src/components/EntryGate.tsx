"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { getBoardSlug, getSupabaseClient } from "@/lib/supabase";

type EntryGateProps = {
  isAdmin: boolean;
  avatarCount: number;
  children: React.ReactNode;
};

type GateStatus = "idle" | "checking" | "granted" | "denied";

function getStorageKey(slug: string): string {
  return `avathink_access_${slug}`;
}

function subscribeStorage(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("storage", callback);
  };
}

function subscribeReducedMotion(callback: () => void): () => void {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", callback);
  return () => {
    media.removeEventListener("change", callback);
  };
}

export default function EntryGate({
  isAdmin,
  avatarCount,
  children,
}: EntryGateProps) {
  const slug = getBoardSlug();
  const [grantedInSession, setGrantedInSession] = useState(false);
  const [visibleLines, setVisibleLines] = useState(0);
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<GateStatus>("idle");
  const [errorDetail, setErrorDetail] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const savedInStorage = useSyncExternalStore(
    subscribeStorage,
    () => {
      try {
        return window.sessionStorage.getItem(getStorageKey(slug)) === "granted";
      } catch {
        return false;
      }
    },
    () => false,
  );

  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );

  const hasAccess = isAdmin || grantedInSession || savedInStorage;

  const bootLines = [
    "> iniciando avaThink...",
    "> conectando con la base de datos... OK",
    `> cargando ${avatarCount} avatares... OK`,
  ];

  const shownLines = reducedMotion ? bootLines.length : visibleLines;
  const bootReady = shownLines >= bootLines.length;

  useEffect(() => {
    if (!isClient || hasAccess || reducedMotion) {
      return;
    }

    let step = 0;
    const timer = window.setInterval(() => {
      step += 1;
      setVisibleLines(step);

      if (step >= bootLines.length) {
        window.clearInterval(timer);
      }
    }, 260);

    return () => {
      window.clearInterval(timer);
    };
  }, [bootLines.length, hasAccess, isClient, reducedMotion]);

  useEffect(() => {
    if (isClient && bootReady && !hasAccess) {
      inputRef.current?.focus();
    }
  }, [bootReady, hasAccess, isClient]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (status === "checking" || status === "granted") {
      return;
    }

    const trimmed = code.trim();

    if (trimmed.length === 0) {
      setStatus("denied");
      setErrorDetail(null);
      return;
    }

    setStatus("checking");
    setErrorDetail(null);

    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase.rpc("check_access_code", {
        p_slug: slug,
        p_code: trimmed,
      });

      if (error) {
        setStatus("denied");
        setErrorDetail("No se pudo validar el código.");
        return;
      }

      if (data === true) {
        setStatus("granted");

        try {
          window.sessionStorage.setItem(getStorageKey(slug), "granted");
        } catch {
          // Ignora si sessionStorage no está disponible.
        }

        if (reducedMotion) {
          setGrantedInSession(true);
          return;
        }

        window.setTimeout(() => {
          setGrantedInSession(true);
        }, 450);
        return;
      }

      setStatus("denied");
    } catch {
      setStatus("denied");
      setErrorDetail("Error de conexión al validar el código.");
    }
  }

  if (hasAccess) {
    return <div className="animate-enter">{children}</div>;
  }

  if (!isClient) {
    return null;
  }

  const panelClass =
    status === "denied" ? "animate-shake border-danger" : "border-line";

  return (
    <main className="flex min-h-full items-center justify-center bg-bg px-4 py-8">
      <section className={`w-full max-w-lg border bg-panel p-6 ${panelClass}`}>
        <p className="text-xs tracking-[0.25em] text-meme-fg">[ AVATHINK ]</p>
        <div className="mt-4 space-y-2 text-xs leading-6 text-fg">
          {bootLines.slice(0, shownLines).map((line) => {
            return <p key={line}>{line}</p>;
          })}
        </div>

        {bootReady ? (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <label
              htmlFor="entry-access-code"
              className="flex items-center gap-2 border border-line bg-bg px-3 py-2 text-sm text-strong"
            >
              <span className="shrink-0 text-meme-fg">
                &gt; código de acceso:
              </span>
              <input
                ref={inputRef}
                id="entry-access-code"
                type="password"
                autoComplete="off"
                disabled={status === "checking" || status === "granted"}
                value={code}
                placeholder="_"
                onChange={(event) => {
                  setCode(event.target.value);
                  if (status === "denied") {
                    setStatus("idle");
                    setErrorDetail(null);
                  }
                }}
                className="blink-caret w-full bg-transparent text-sm text-strong outline-none placeholder:text-strong"
              />
            </label>

            {status === "granted" ? (
              <p className="text-xs tracking-[0.2em] text-strong">
                ACCESS GRANTED
              </p>
            ) : null}

            {status === "denied" ? (
              <p role="alert" className="text-xs tracking-[0.15em] text-danger">
                {errorDetail
                  ? `ACCESO DENEGADO · ${errorDetail}`
                  : "ACCESO DENEGADO"}
              </p>
            ) : null}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={status === "checking" || status === "granted"}
                className="border border-meme bg-meme px-4 py-2 text-xs tracking-[0.15em] text-strong disabled:opacity-50"
              >
                {status === "checking" ? "VALIDANDO..." : "ENTRAR"}
              </button>
            </div>
          </form>
        ) : null}
      </section>
    </main>
  );
}
