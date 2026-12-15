import Image from "next/image";
import type { Avatar, Zone } from "@/lib/types";

type AvatarCardProps = {
  avatar: Avatar;
  selected: boolean;
  editingEnabled: boolean;
  onSelect: (id: string) => void;
  onWrite: (id: string, zone: Zone) => void;
};

export default function AvatarCard({
  avatar,
  selected,
  editingEnabled,
  onSelect,
  onWrite,
}: AvatarCardProps) {
  const borderClass = selected
    ? "border-strong"
    : "border-line hover:border-fg";

  return (
    <article className={`animate-enter border bg-panel ${borderClass}`}>
      <button
        type="button"
        onClick={() => {
          onSelect(avatar.id);
        }}
        className="block w-full p-2 text-left"
      >
        <div className="relative aspect-square w-full overflow-hidden rounded-[4px] border border-line">
          <Image
            src={avatar.imageUrl}
            alt={avatar.name}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="object-cover"
          />
        </div>
        <p className="truncate px-1 pt-2 text-xs text-strong">{avatar.name}</p>
      </button>
      {editingEnabled ? (
        <div className="flex gap-2 px-2 pb-2">
          <button
            type="button"
            aria-label={`Escribir en words zone de ${avatar.name}`}
            onClick={() => {
              onWrite(avatar.id, "words");
            }}
            className="h-9 flex-1 rounded-[4px] border border-strong bg-strong px-1.5 text-[10px] font-medium tracking-[0.06em] text-bg transition-opacity hover:opacity-90"
          >
            WORDS ZONE
          </button>
          <button
            type="button"
            aria-label={`Escribir en meme zone de ${avatar.name}`}
            onClick={() => {
              onWrite(avatar.id, "meme");
            }}
            className="h-9 flex-1 rounded-[4px] border border-meme bg-meme px-1.5 text-[10px] font-medium tracking-[0.06em] text-strong transition-opacity hover:opacity-90"
          >
            MEME ZONE
          </button>
        </div>
      ) : null}
    </article>
  );
}
