import AvatarCard from "@/components/AvatarCard";
import type { Avatar, Zone } from "@/lib/types";

type AvatarGridProps = {
  avatars: Avatar[];
  selectedId: string;
  onSelect: (id: string) => void;
  onWrite: (id: string, zone: Zone) => void;
};

export default function AvatarGrid({
  avatars,
  selectedId,
  onSelect,
  onWrite,
}: AvatarGridProps) {
  return (
    <section
      aria-label="Avatares"
      className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4"
    >
      {avatars.map((avatar) => {
        const selected = avatar.id === selectedId;

        return (
          <AvatarCard
            key={avatar.id}
            avatar={avatar}
            selected={selected}
            onSelect={onSelect}
            onWrite={onWrite}
          />
        );
      })}
    </section>
  );
}
