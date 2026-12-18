import AvatarCard from "@/components/AvatarCard";
import type { Avatar, Zone } from "@/lib/types";

type AvatarGridProps = {
  avatars: Avatar[];
  activeAvatarId: string | null;
  editingEnabled: boolean;
  onView: (id: string) => void;
  onWrite: (id: string, zone: Zone) => void;
};

export default function AvatarGrid({
  avatars,
  activeAvatarId,
  editingEnabled,
  onView,
  onWrite,
}: AvatarGridProps) {
  return (
    <section
      aria-label="Avatares"
      className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 xl:grid-cols-8"
    >
      {avatars.map((avatar) => {

        return (
          <AvatarCard
            key={avatar.id}
            avatar={avatar}
            active={avatar.id === activeAvatarId}
            editingEnabled={editingEnabled}
            onView={onView}
            onWrite={onWrite}
          />
        );
      })}
    </section>
  );
}
