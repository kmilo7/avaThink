import Image from "next/image";
import { LABELS } from "@/lib/labels";
import type { Avatar, Zone } from "@/lib/types";

type AvatarCardProps = {
  avatar: Avatar;
  active: boolean;
  editingEnabled: boolean;
  onView: (id: string) => void;
  onWrite: (id: string, zone: Zone) => void;
};

export default function AvatarCard({
  avatar,
  active,
  editingEnabled,
  onView,
  onWrite,
}: AvatarCardProps) {
  const borderClass = "border-line hover:border-fg";

  return (
    <article
      className={`group animate-enter border bg-panel transition-all duration-300 ${borderClass} ${
        active ? "avatar-live-pulse" : ""
      }`}
    >
      <div className="block w-full p-2 text-left">
        <div className="relative aspect-square w-full overflow-hidden rounded-[4px] border border-line">
          <Image
            src={avatar.imageUrl}
            alt={avatar.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, (max-width: 1280px) 17vw, 13vw"
            className="avatar-img object-cover"
          />

          {/* Contadores de mensajes */}
          <div className="absolute left-1 top-1 z-10 bg-bg/90 px-1.5 py-1 text-[10px] font-medium text-meme-fg">
            W {avatar.messages.filter((message) => message.zone === "words").length}
          </div>

          <div className="absolute right-1 top-1 z-10 bg-bg/90 px-1.5 py-1 text-[10px] font-medium text-fg">
            M {avatar.messages.filter((message) => message.zone === "meme").length}
          </div>
        </div>
        <p className="truncate px-1 pt-2 text-center text-xs text-strong">{avatar.name}</p>
      </div>
      <div className="px-2 pb-2">
        <button
          type="button"
          aria-label={`${LABELS.view} messages for ${avatar.name}`}
          onClick={() => {
            onView(avatar.id);
          }}
          className="h-9 w-full rounded-[4px] border border-line bg-bg px-1.5 text-[10px] font-medium tracking-[0.12em] text-fg transition-colors hover:border-strong hover:text-strong"
        >
          {LABELS.view}
        </button>
        {editingEnabled ? (
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              aria-label={`Write in words zone for ${avatar.name}`}
              onClick={() => {
                onWrite(avatar.id, "words");
              }}
              className="h-9 flex-1 rounded-[4px] border border-strong bg-strong px-1.5 text-[10px] font-medium tracking-[0.06em] text-bg transition-opacity hover:opacity-90"
            >
              {LABELS.words}
            </button>
            <button
              type="button"
              aria-label={`Write in meme zone for ${avatar.name}`}
              onClick={() => {
                onWrite(avatar.id, "meme");
              }}
              className="h-9 flex-1 rounded-[4px] border border-meme bg-meme px-1.5 text-[10px] font-medium tracking-[0.06em] text-strong transition-opacity hover:opacity-90"
            >
              {LABELS.meme}
            </button>
          </div>
        ) : null}
      </div>
    </article>
  );
}
