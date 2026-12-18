import { LABELS } from "@/lib/labels";

type AdminBarProps = {
  editingEnabled: boolean;
  toggling: boolean;
  avatarsOpen: boolean;
  adminEmail: string | null;
  error: string | null;
  onToggleEditing: () => void;
  onToggleAvatars: () => void;
  onSignOut: () => void;
};

export default function AdminBar({
  editingEnabled,
  toggling,
  avatarsOpen,
  adminEmail,
  error,
  onToggleEditing,
  onToggleAvatars,
  onSignOut,
}: AdminBarProps) {
  let toggleLabel: string = LABELS.editOff;
  let toggleClass = "border-line bg-bg text-fg hover:border-fg";

  if (editingEnabled) {
    toggleLabel = LABELS.editOn;
    toggleClass = "border-meme bg-meme text-strong";
  }

  return (
    <section
      aria-label="Admin bar"
      className="mb-6 border border-line bg-panel px-4 py-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs tracking-[0.2em] text-meme-fg">
            [ ADMIN ]
          </span>
          {adminEmail ? (
            <span className="text-xs text-fg">{adminEmail}</span>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={toggling}
            onClick={onToggleEditing}
            className={`border px-3 py-1.5 text-xs tracking-[0.15em] disabled:opacity-50 ${toggleClass}`}
          >
            {toggling ? "UPDATING..." : toggleLabel}
          </button>
          <button
            type="button"
            onClick={onToggleAvatars}
            className={`border px-3 py-1.5 text-xs tracking-[0.15em] ${
              avatarsOpen
                ? "border-meme bg-meme text-strong"
                : "border-line bg-bg text-fg hover:border-fg"
            }`}
          >
            { LABELS.avatarsButton }
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="border border-line px-3 py-1.5 text-xs tracking-[0.15em] text-fg hover:border-fg"
          >
            { LABELS.exitButton }
          </button>
        </div>
      </div>
      {error ? (
        <p role="alert" className="mt-2 text-xs text-danger">
          {error}
        </p>
      ) : null}
    </section>
  );
}
