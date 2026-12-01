import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { ArrowRight } from "lucide-react";

type Props = {
  href: string;
  /** Il disegno in cima alla card (il `GameArt` di ogni mondo). */
  art: ReactNode;
  label: string;
  /** Classe aggiuntiva dell'etichetta, per il colore del singolo gioco. */
  labelClassName?: string;
  /** Lingua dell'etichetta, quando non è l'italiano (per esempio i titoli inglesi). */
  labelLang?: string;
  title: string;
  description: string;
  /** Icona e testo della riga in basso, per esempio "Domande a scelta". */
  metaIcon: ReactNode;
  meta: string;
  className?: string;
  style?: CSSProperties;
};

/**
 * La card di un gioco nelle dashboard dei mondi. Il markup è uno solo per tutti i mondi;
 * l'aspetto viene da `language.css` (English, Italiano, Geografia) o `math.css` (Math, Orologio, Logica).
 */
export function GameCard({
  href,
  art,
  label,
  labelClassName,
  labelLang,
  title,
  description,
  metaIcon,
  meta,
  className,
  style,
}: Props) {
  return (
    <Link className={className ? `game-card ${className}` : "game-card"} href={href} style={style}>
      {art}
      <div className="game-card-body">
        <span className={labelClassName ? `category-label ${labelClassName}` : "category-label"} lang={labelLang}>
          {label}
        </span>
        <h3>{title}</h3>
        <p>{description}</p>
        <div className="game-card-bottom">
          <span>
            {metaIcon}
            {/* Un solo nodo di testo: frammenti adiacenti verrebbero uniti nell'HTML del server. */}
            {` ${meta} `}
            <span className="meta-dot">/</span> al tuo ritmo
          </span>
          <span className="play-arrow">
            <ArrowRight size={20} />
          </span>
        </div>
      </div>
    </Link>
  );
}
