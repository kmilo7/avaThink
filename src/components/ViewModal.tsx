"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { LABELS } from "@/lib/labels";
import type { Avatar, Message, Zone } from "@/lib/types";

type ViewModalProps = {
  avatar: Avatar;
  isAdmin?: boolean;
  deletingMessageId?: string | null;
  onDeleteMessage?: (messageId: string) => void;
  exporting?: boolean;
  exportError?: string | null;
  onExport: () => void;
  onClose: () => void;
};

type ZoneListProps = {
  zone: Zone;
  messages: Message[];
  isAdmin: boolean;
  deletingMessageId: string | null;
  onDeleteMessage?: (messageId: string) => void;
};

function ZoneList({
  zone,
  messages,
  isAdmin,
  deletingMessageId,
  onDeleteMessage,
}: ZoneListProps) {
  const isWords = zone === "words";
  const label = isWords ? LABELS.wordsZone : LABELS.memeZone;
  const borderClass = isWords ? "border-strong" : "border-meme";
  const textClass = isWords ? "text-strong" : "text-meme-fg";

  return (
    <section className={`border bg-panel p-4 ${borderClass}`}>
      <p className={`mb-3 text-xs tracking-[0.2em] ${textClass}`}>
        {label} · {messages.length}
      </p>
      {messages.length === 0 ? (
        <p className="blink-caret text-sm text-fg">{LABELS.noMessages}</p>
      ) : (
        <ul className="space-y-3 lg:max-h-[55vh] lg:overflow-y-auto lg:pr-2">
          {messages.map((entry) => {
            const isDeleting = deletingMessageId === entry.id;

            return (
              <li
                key={entry.id}
                className="flex items-start justify-between gap-3"
              >
                <span className={`text-sm leading-6 ${textClass}`}>
                  {entry.content}
                </span>
                {isAdmin && onDeleteMessage ? (
                  <button
                    type="button"
                    disabled={isDeleting}
                    aria-label="Delete message"
                    onClick={() => {
                      onDeleteMessage(entry.id);
                    }}
                    className="shrink-0 border border-danger px-2 py-0.5 text-[11px] tracking-[0.1em] text-danger disabled:opacity-40"
                  >
                    {isDeleting ? LABELS.deleting : LABELS.delete}
                  </button>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default function ViewModal({
  avatar,
  isAdmin = false,
  deletingMessageId = null,
  onDeleteMessage,
  exporting = false,
  exportError = null,
  onExport,
  onClose,
}: ViewModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const words = avatar.messages.filter((entry) => entry.zone === "words");
  const memes = avatar.messages.filter((entry) => entry.zone === "meme");

  // Al abrir: enfoca el botón de cerrar. Al cerrar: devuelve el foco al botón anterior.
  useEffect(() => {
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    closeRef.current?.focus();

    return () => {
      previousFocusRef.current?.focus();
    };
  }, []);

  // Esc cierra el modal; Tab se queda dentro del modal.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key !== "Tab" || dialogRef.current === null) {
        return;
      }

      const focusables = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          "button:not(:disabled), [href], [tabindex]:not([tabindex='-1'])",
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
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-bg/70 px-4 py-6 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Messages for ${avatar.name}`}
        className="animate-zoom max-h-full w-full max-w-5xl overflow-y-auto border border-line bg-bg p-4"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <p className="text-xs tracking-[0.2em] text-meme-fg">
            [ {LABELS.view} ]
          </p>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="border border-line px-3 py-1.5 text-xs tracking-[0.15em] text-fg hover:border-fg"
          >
            {LABELS.close}
          </button>
        </div>
        <div className="grid gap-3 lg:grid-cols-[minmax(220px,280px)_1fr_1fr] lg:items-start">
          <div className="border border-line bg-panel p-3">
            <div className="relative aspect-square w-full overflow-hidden rounded-[4px] border border-line">
              <Image
                src={avatar.imageUrl}
                alt={avatar.name}
                fill
                sizes="280px"
                className="object-cover"
                priority
              />
            </div>
            <h2 className="mt-3 text-center text-sm text-strong">
              {avatar.name}
            </h2>
            <button
              type="button"
              disabled={exporting}
              onClick={onExport}
              className="mt-3 w-full border border-line bg-bg px-3 py-2 text-xs tracking-[0.15em] text-strong hover:border-meme disabled:opacity-50"
            >
              {exporting ? LABELS.exporting : LABELS.export}
            </button>
            {exportError ? (
              <p role="alert" className="mt-2 text-center text-xs text-danger">
                {exportError}
              </p>
            ) : null}
          </div>
          <ZoneList
            zone="words"
            messages={words}
            isAdmin={isAdmin}
            deletingMessageId={deletingMessageId}
            onDeleteMessage={onDeleteMessage}
          />
          <ZoneList
            zone="meme"
            messages={memes}
            isAdmin={isAdmin}
            deletingMessageId={deletingMessageId}
            onDeleteMessage={onDeleteMessage}
          />
        </div>
      </div>
    </div>
  );
}
