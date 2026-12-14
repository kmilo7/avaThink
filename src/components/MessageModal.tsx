"use client";

import { useEffect, useRef, useState } from "react";
import type { Zone } from "@/lib/types";

const MAX_LENGTH = 280;

type MessageModalProps = {
  zone: Zone;
  name: string;
  onCancel: () => void;
  onSave: (content: string) => void;
};

export default function MessageModal({
  zone,
  name,
  onCancel,
  onSave,
}: MessageModalProps) {
  const [text, setText] = useState("");
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const isWords = zone === "words";
  const trimmed = text.trim();
  const canSave = trimmed.length > 0;

  useEffect(() => {
    fieldRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onCancel();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onCancel]);

  const boxClass = isWords
    ? "bg-strong text-bg"
    : "bg-meme text-strong";
  const label = isWords ? "[ WORDS_ZONE ]" : "[ MEME_ZONE ]";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-bg/70 px-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onCancel();
        }
      }}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-label={`Mensaje para ${name}`}
        className={`w-full max-w-lg border border-bg p-4 ${boxClass}`}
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
        <textarea
          ref={fieldRef}
          value={text}
          maxLength={MAX_LENGTH}
          rows={5}
          placeholder="_"
          aria-label="Mensaje"
          onChange={(event) => {
            setText(event.target.value);
          }}
          className="blink-caret mt-4 w-full resize-none bg-transparent text-sm leading-6 outline-none placeholder:text-current"
        />
        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-xs">
            {text.length}/{MAX_LENGTH}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="border border-current px-3 py-2 text-xs tracking-[0.15em]"
            >
              CANCELAR
            </button>
            <button
              type="submit"
              disabled={!canSave}
              className="border border-bg bg-bg px-3 py-2 text-xs tracking-[0.15em] text-strong disabled:opacity-40"
            >
              GUARDAR
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
