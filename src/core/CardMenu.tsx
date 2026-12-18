export interface MenuItem {
  id: string;
  icon: string;
  label: string;
  color?: string;
}

interface CardMenuProps {
  title: string;
  items: readonly MenuItem[];
  onPick: (id: string) => void;
  onBack?: () => void;
  backLabel?: string;
}

/** Generic grid of big cards, used for both menu levels. */
export function CardMenu({ title, items, onPick, onBack, backLabel }: CardMenuProps) {
  return (
    <section className="menu">
      {onBack && (
        <button type="button" className="link" onClick={onBack}>
          {backLabel}
        </button>
      )}
      <h2>{title}</h2>
      <div className="cards-scroll">
        <div className={`cards ${items.length > 6 ? 'dense' : ''}`}>
          {items.map((it) => (
            <button key={it.id} type="button" className="card" style={{ background: it.color }} onClick={() => onPick(it.id)}>
              <span className="card-icon">{it.icon}</span>
              <span className="card-label">{it.label}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
