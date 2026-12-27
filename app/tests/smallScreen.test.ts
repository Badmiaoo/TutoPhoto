// Tests rapides des deux blocs dépliables du viseur sur petit écran (ui/smallScreen.ts, issue #378). Attendu : le choix de
// Julien du 26 décembre 2026, déplier l'un replie l'autre, sur petit écran seulement. Que le bouton « Vue de dessus »
// reçoit alors le toucher se vérifie dans un navigateur : étape « mise-en-page » de la routine.
import { test } from "node:test";
import assert from "node:assert/strict";
import { foldAll, foldEachOther, type Foldable } from "../src/ui/smallScreen";

class Block implements Foldable {
  expanded = false;
  onUnfold = () => {};
  isExpanded() {
    return this.expanded;
  }
  fold() {
    this.expanded = false;
  }
  unfold() {
    this.expanded = true;
    this.onUnfold();
  }
}

/** Deux blocs reliés, et de quoi changer la taille de la fenêtre. */
function setUp(matches: boolean) {
  let changed = () => {};
  const small = { matches, addEventListener: (_type: string, listener: () => void) => void (changed = listener) };
  const topView = new Block();
  const balance = new Block();
  foldEachOther(small as unknown as MediaQueryList, topView, balance);
  const resize = (now: boolean) => {
    small.matches = now;
    changed();
  };
  return { topView, balance, resize };
}

test("petit écran : déplier un bloc replie l'autre, dans les deux sens", () => {
  const { topView, balance } = setUp(true);
  balance.unfold();
  topView.unfold();
  assert.deepEqual([topView.expanded, balance.expanded], [true, false]);
  balance.unfold();
  assert.deepEqual([topView.expanded, balance.expanded], [false, true]);
});

test("grand écran : les deux blocs restent dépliés ensemble", () => {
  const { topView, balance } = setUp(false);
  balance.unfold();
  topView.unfold();
  assert.deepEqual([topView.expanded, balance.expanded], [true, true]);
});

test("fenêtre réduite avec les deux blocs dépliés : la vue de dessus reste, l'indicateur se replie", () => {
  const { topView, balance, resize } = setUp(false);
  balance.unfold();
  topView.unfold();
  resize(true);
  assert.deepEqual([topView.expanded, balance.expanded], [true, false]);
});

test("fenêtre réduite avec l'indicateur seul déplié : il le reste", () => {
  const { topView, balance, resize } = setUp(false);
  balance.unfold();
  resize(true);
  assert.deepEqual([topView.expanded, balance.expanded], [false, true]);
});

test("failure message on a small screen: both blocks fold, one not created yet is skipped (issue #291)", () => {
  const { topView, balance } = setUp(false);
  balance.unfold();
  topView.unfold();
  foldAll({ matches: true }, [topView, null, balance]);
  assert.deepEqual([topView.expanded, balance.expanded], [false, false]);
});

test("failure message on a large screen: the blocks stay as they are", () => {
  const { topView, balance } = setUp(false);
  balance.unfold();
  foldAll({ matches: false }, [topView, balance]);
  assert.deepEqual([topView.expanded, balance.expanded], [false, true]);
});
