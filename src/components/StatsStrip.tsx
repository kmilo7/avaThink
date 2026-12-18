import { LABELS } from "@/lib/labels";

type StatsStripProps = {
  avatarCount: number;
  messageCount: number;
  editingEnabled: boolean;
};

export default function StatsStrip({
  avatarCount,
  messageCount,
  editingEnabled,
}: StatsStripProps) {
  let editLabel: string = LABELS.statsClosed;
  let editClass = "text-fg";

  if (editingEnabled) {
    editLabel = LABELS.statsOpen;
    editClass = "text-meme-fg";
  }

  return (
    <section
      aria-label="Board stats"
      className="animate-enter mb-6 flex flex-wrap items-center gap-x-6 gap-y-2 border border-line bg-panel px-4 py-3 text-xs tracking-[0.15em] text-fg"
    >
      <span>
        <span className="text-strong">{avatarCount}</span> {LABELS.statsAvatars}
      </span>
      <span>
        <span className="text-strong">{messageCount}</span> {LABELS.statsMessages}
      </span>
      <span>
        {LABELS.statsEdit}: <span className={editClass}>{editLabel}</span>
      </span>
    </section>
  );
}
