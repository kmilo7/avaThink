const AUTHOR_LINKS = [
  { label: "GitHub", href: "https://github.com/kmilo7" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/kmilo" },
];

export default function SiteFooter() {
  return (
    <footer className="border-t border-line px-4 py-4 text-xs tracking-[0.15em] text-fg sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span>
          [ avaThink ] · por <span className="text-strong">kmilo7</span>
        </span>
        <nav aria-label="Enlaces del autor" className="flex gap-4">
          {AUTHOR_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-meme-fg underline-offset-4 hover:underline focus-visible:underline"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
