import type { RefObject } from "react";
import type { Avatar } from "@/lib/types";

type ExportCardProps = {
  cardRef: RefObject<HTMLDivElement | null>;
  avatar: Avatar;
  boardName: string;
};

export default function ExportCard({
  cardRef,
  avatar,
  boardName,
}: ExportCardProps) {
  const words = avatar.messages.filter((entry) => {
    if (entry.zone === "words") {
      return true;
    }

    return false;
  });

  const memes = avatar.messages.filter((entry) => {
    if (entry.zone === "meme") {
      return true;
    }

    return false;
  });

  const dateLabel = new Date().toLocaleDateString("es-CO", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed -left-[9999px] top-0"
    >
      <div
        ref={cardRef}
        className="w-[1080px] border border-line bg-bg p-10 text-fg"
      >
        <header className="flex items-center gap-6 border border-line bg-panel p-6">
          <div className="h-36 w-36 shrink-0 border border-line bg-bg">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={avatar.imageUrl}
              alt={avatar.name}
              crossOrigin="anonymous"
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <p className="text-xs tracking-[0.25em] text-meme-fg">
              [ AVATHINK ]
            </p>
            <h2 className="mt-2 text-3xl text-strong">{avatar.name}</h2>
          </div>
        </header>

        <div className="mt-6 grid grid-cols-2 gap-6">
          <section className="border border-strong bg-panel p-6">
            <p className="mb-4 text-xs tracking-[0.2em] text-strong">
              [ WORDS_ZONE ]
            </p>
            {words.length === 0 ? (
              <p className="text-sm text-fg">sin mensajes</p>
            ) : (
              <ul className="space-y-3">
                {words.map((entry) => {
                  return (
                    <li
                      key={entry.id}
                      className="border-b border-line pb-2 text-sm leading-6 text-strong last:border-b-0 last:pb-0"
                    >
                      {entry.content}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="border border-meme bg-panel p-6">
            <p className="mb-4 text-xs tracking-[0.2em] text-meme-fg">
              [ MEME_ZONE ]
            </p>
            {memes.length === 0 ? (
              <p className="text-sm text-fg">no messages yet</p>
            ) : (
              <ul className="space-y-3">
                {memes.map((entry) => {
                  return (
                    <li
                      key={entry.id}
                      className="border-b border-line pb-2 text-sm leading-6 text-meme-fg last:border-b-0 last:pb-0"
                    >
                      {entry.content}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        <footer className="mt-6 flex items-center justify-between border border-line bg-panel px-6 py-4 text-xs tracking-[0.15em] text-fg">
          <span>{boardName} · avaThink by kmilo7</span>
          <span>{dateLabel}</span>
        </footer>
      </div>
    </div>
  );
}
