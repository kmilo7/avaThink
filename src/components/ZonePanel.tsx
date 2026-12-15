import Image from "next/image";
import type { Avatar, Message, Zone } from "@/lib/types";

type ZonePanelProps = {
  avatar: Avatar;
  isAdmin?: boolean;
  deletingMessageId?: string | null;
  onDeleteMessage?: (messageId: string) => void;
  exporting?: boolean;
  exportError?: string | null;
  onExport?: () => void;
};

function ZoneColumn({
  zone,
  messages,
  isAdmin = false,
  deletingMessageId = null,
  onDeleteMessage,
}: {
  zone: Zone;
  messages: Message[];
  isAdmin?: boolean;
  deletingMessageId?: string | null;
  onDeleteMessage?: (messageId: string) => void;
}) {
  const isWords = zone === "words";
  const label = isWords ? "[ WORDS_ZONE ]" : "[ MEME_ZONE ]";
  const borderClass = isWords ? "border-strong" : "border-meme";
  const labelClass = isWords ? "text-strong" : "text-meme-fg";
  const textClass = isWords ? "text-strong" : "text-meme-fg";

  return (
    <section className={`h-full min-h-48 border bg-panel p-4 ${borderClass}`}>
      <p className={`mb-3 text-xs tracking-[0.2em] ${labelClass}`}>{label}</p>
      {messages.length === 0 ? (
        <p className="text-sm text-fg">sin mensajes</p>
      ) : (
        <ul className="space-y-3">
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
                    aria-label="Borrar mensaje"
                    onClick={() => {
                      onDeleteMessage(entry.id);
                    }}
                    className="shrink-0 border border-danger px-2 py-0.5 text-[11px] tracking-[0.1em] text-danger disabled:opacity-40"
                  >
                    {isDeleting ? "..." : "BORRAR"}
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

export default function ZonePanel({
  avatar,
  isAdmin = false,
  deletingMessageId = null,
  onDeleteMessage,
  exporting = false,
  exportError = null,
  onExport,
}: ZonePanelProps) {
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

  return (
    <section className="animate-enter grid gap-3 lg:grid-cols-[minmax(240px,320px)_1fr_1fr] lg:items-stretch">
      <div className="border border-line bg-panel p-3 sm:p-4">
        <div className="relative aspect-square w-full overflow-hidden rounded-[4px] border border-line">
          <Image
            src={avatar.imageUrl}
            alt={avatar.name}
            fill
            sizes="188px"
            className="object-cover"
            priority
            loading="eager"
          />
        </div>
        <h2 className="mt-3 text-center text-sm text-strong">{avatar.name}</h2>
        {onExport ? (
          <button
            type="button"
            disabled={exporting}
            onClick={onExport}
            className="mt-3 w-full border border-line bg-bg px-3 py-2 text-xs tracking-[0.15em] text-strong hover:border-meme disabled:opacity-50"
          >
            {exporting ? "EXPORTANDO..." : "EXPORTAR"}
          </button>
        ) : null}
        {exportError ? (
          <p role="alert" className="mt-2 text-center text-xs text-danger">
            {exportError}
          </p>
        ) : null}
      </div>
      <ZoneColumn
        zone="words"
        messages={words}
        isAdmin={isAdmin}
        deletingMessageId={deletingMessageId}
        onDeleteMessage={onDeleteMessage}
      />
      <ZoneColumn
        zone="meme"
        messages={memes}
        isAdmin={isAdmin}
        deletingMessageId={deletingMessageId}
        onDeleteMessage={onDeleteMessage}
      />
    </section>
  );
}
