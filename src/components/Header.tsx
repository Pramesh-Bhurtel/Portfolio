"use client";
const items = [
  ["about", "About"], ["skills", "Skills"], ["projects", "Projects"],
  ["certificates", "Certificates"], ["experience", "Experience"], ["contact", "Contact"],
];
export default function Header({ go }: { go: (id: string) => void }) {
  return (
    <header className="header">
      <nav aria-label="Sections">
        {items.map(([id, label]) => (
          <a key={id} href={`#${id}`} onClick={(e) => { e.preventDefault(); go(id); }}>{label}</a>
        ))}
      </nav>
    </header>
  );
}
