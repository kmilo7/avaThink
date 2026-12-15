"use client";

import { useEffect, useRef, useState } from "react";
import type { Zone } from "@/lib/types";

const MAX_LENGTH = 280;

type MessageModalProps = {
  zone: Zone;
  name: string;
  saving?: boolean;
  error?: string | null;
  onCancel: () => void;
  onSave: (content: string) => void;
};

export default function MessageModal({
  zone,
  name,
  saving = false,
  error = null,
  onCancel,
  onSave,
}: MessageModalProps) {
  const [text, setText] = useState("");
  const dialogRef = useRef<HTMLFormElement>(null);
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const isWords = zone === "words";
  const trimmed = text.trim();
  const canSave = trimmed.length > 0 && !saving;

  useEffect(() => {
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    fieldRef.current?.focus();

    return () => {
      previousFocusRef.current?.focus();
    };
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !saving) {
        onCancel();
        return;
      }

      if (event.key !== "Tab" || dialogRef.current === null) {
        return;
      }

      const focusables = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          "textarea:not(:disabled), button:not(:disabled), input:not(:disabled), [href], [tabindex]:not([tabindex='-1'])",
        ),
      );

      if (focusables.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;

      if (event.shiftKey) {
        if (active === first || !dialogRef.current.contains(active)) {
          event.preventDefault();
          last.focus();
        }
        return;
      }

      if (active === last || !dialogRef.current.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onCancel, saving]);

  const boxClass = isWords
    ? "bg-strong text-bg"
    : "bg-meme text-strong";
  const label = isWords ? "[ WORDS_ZONE ]" : "[ MEME_ZONE ]";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-bg/70 px-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) {
          onCancel();
        }
      }}
    >
      <form
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Mensaje para ${name}`}
        className={`animate-enter w-full max-w-lg border border-bg p-4 ${boxClass}`}
        onSubmit={(event) => {
          event.preventDefault();
          if (!canSave) {
            return;
          }
          onSave(trimmed);
        }}
      >
        <p className="text-xs tracking-[0.2em]">{label}</p>
        <p className="mt-2 text-sm">{name}</p>
        <p className="mt-1 text-[11px] opacity-80">
          Mensaje anónimo. Mantén el respeto; el admin puede moderar.
        </p>
        <textarea
          ref={fieldRef}
          value={text}
          maxLength={MAX_LENGTH}
          rows={5}
          disabled={saving}
          placeholder="_"
          aria-label="Mensaje"
          onChange={(event) => {
            setText(event.target.value);
          }}
          className="blink-caret mt-4 w-full resize-none bg-transparent text-sm leading-6 outline-none placeholder:text-current disabled:opacity-60"
        />
        {error ? (
          <p
            role="alert"
            className="mt-3 border border-danger bg-bg px-3 py-2 text-xs text-danger"
          >
            {error}
          </p>
        ) : null}
        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-xs">
            {text.length}/{MAX_LENGTH}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={onCancel}
              className="border border-current px-3 py-2 text-xs tracking-[0.15em] disabled:opacity-40"
            >
              CANCELAR
            </button>
            <button
              type="submit"
              disabled={!canSave}
              className="border border-bg bg-bg px-3 py-2 text-xs tracking-[0.15em] text-strong disabled:opacity-40"
            >
              {saving ? "GUARDANDO..." : "GUARDAR"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
