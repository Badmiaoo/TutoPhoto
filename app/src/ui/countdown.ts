// Compte à rebours du retardateur (ui/shutter.ts), sans page ni rendu : les tests rapides l'essaient sans navigateur
// (app/tests/countdown.test.ts).

export class Countdown {
  private timer: ReturnType<typeof setTimeout> | null = null;

  running(): boolean {
    return this.timer !== null;
  }

  /** `show` reçoit les secondes restantes, dès le départ puis à chaque seconde ; `done` est appelé à la fin du compte. */
  start(seconds: number, show: (left: number) => void, done: () => void): void {
    this.stop();
    let left = seconds;
    const tick = () => {
      left--;
      if (left > 0) {
        show(left);
        this.timer = setTimeout(tick, 1000);
        return;
      }
      this.timer = null;
      done();
    };
    show(left);
    this.timer = setTimeout(tick, 1000);
  }

  /** Arrête le compte : `done` ne sera pas appelé. Faux si aucun compte n'était en cours. */
  stop(): boolean {
    if (this.timer === null) return false;
    clearTimeout(this.timer);
    this.timer = null;
    return true;
  }
}
