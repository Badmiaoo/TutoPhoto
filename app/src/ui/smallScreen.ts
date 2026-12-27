// Petit écran : les deux blocs dépliables du viseur, l'indicateur d'équilibre (ui/balance.ts) et la vue de dessus
// (ui/topView.ts), y sont repliés au départ et n'y sont jamais dépliés ensemble.

/** Fenêtre de 700 px de large ou de 500 px de haut au plus : les mêmes seuils que dans style.css. */
export const smallScreen = (): MediaQueryList => window.matchMedia("(max-width: 700px), (max-height: 500px)");

/** Bloc du viseur qu'un bouton replie et déplie. */
export interface Foldable {
  isExpanded(): boolean;
  fold(): void;
  /** Appelé quand un toucher de son bouton vient de le déplier. */
  onUnfold: () => void;
}

/**
 * Sur petit écran, déplier un bloc replie l'autre : les deux ne tiennent pas dans le viseur, et l'indicateur y passait
 * sur le bouton « Vue de dessus », qui ne recevait plus le toucher (choix de Julien, 26 décembre 2026, issue #378). Une
 * fenêtre réduite avec les deux dépliés garde le premier. Sur grand écran, chacun se déplie à part.
 */
export function foldEachOther(small: Pick<MediaQueryList, "matches" | "addEventListener">, kept: Foldable, other: Foldable): void {
  kept.onUnfold = () => {
    if (small.matches) other.fold();
  };
  other.onUnfold = () => {
    if (small.matches) kept.fold();
  };
  small.addEventListener("change", () => {
    if (small.matches && kept.isExpanded()) other.fold();
  });
}

/** On a small screen, folds the blocks, when a failure message comes in their place; a block not created yet is null. */
export function foldAll(small: Pick<MediaQueryList, "matches">, blocks: readonly (Pick<Foldable, "fold"> | null)[]): void {
  if (!small.matches) return;
  for (const block of blocks) block?.fold();
}
