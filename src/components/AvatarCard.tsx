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
    <article className={`border bg-panel ${borderClass}`}>
      <button
        type="button"
        onClick={() => {
          onSelect(avatar.id);
        }}
        className="block w-full text-left"
      >
        <div className="relative aspect-square w-full border-b border-line">
          <Image
            src={avatar.imageUrl}
            alt={avatar.name}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="object-cover"
          />
        </div>
        <p className="truncate px-2 py-2 text-xs text-strong">{avatar.name}</p>
      </button>
      {editingEnabled ? (
        <div className="flex border-t border-line">
          <button
            type="button"
            aria-label={`Escribir en words zone de ${avatar.name}`}
            onClick={() => {
              onWrite(avatar.id, "words");
            }}
            className="h-8 flex-1 border-r border-line bg-strong"
          />
          <button
            type="button"
            aria-label={`Escribir en meme zone de ${avatar.name}`}
            onClick={() => {
              onWrite(avatar.id, "meme");
            }}
            className="h-8 flex-1 bg-meme"
          />
        </div>
      ) : null}
    </article>
  );
}
