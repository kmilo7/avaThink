import Image from "next/image";
import type { Avatar, Message, Zone } from "@/lib/types";

type ZonePanelProps = {
  avatar: Avatar;
};

function ZoneColumn({
  zone,
  messages,
}: {
  zone: Zone;
  messages: Message[];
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
            return (
              <li key={entry.id} className={`text-sm leading-6 ${textClass}`}>
                {entry.content}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default function ZonePanel({ avatar }: ZonePanelProps) {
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
    <section className="grid gap-3 lg:grid-cols-[minmax(240px,320px)_1fr_1fr] lg:items-stretch">
      <div className="border border-line bg-panel p-3 sm:p-4">
        <div className="relative aspect-square w-full border border-line">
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
      </div>
      <ZoneColumn zone="words" messages={words} />
      <ZoneColumn zone="meme" messages={memes} />
    </section>
  );
}
