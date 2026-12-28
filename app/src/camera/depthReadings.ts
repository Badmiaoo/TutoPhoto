// Who waits for whom among the readings of the viewfinder's depth map (issue #288), kept apart from camera/autofocus.ts
// so that the fast tests can load it without a browser.

export class DepthReadings {
  private queue: Promise<void> = Promise.resolve();
  private running = false;

  /** A step of the autofocus, after those asked before: each starts from the lock and the subject the last one left. */
  inTurn(step: () => void | Promise<void>): Promise<void> {
    this.queue = this.queue
      .then(async () => {
        this.running = true;
        try {
          await step();
        } finally {
          this.running = false;
        }
      })
      .catch((error: unknown) => console.error(error));
    return this.queue;
  }

  /**
   * A reading that changes nothing in the autofocus, the balance indicator's; null if it fails. It neither waits for the
   * steps nor holds them: both can read the same image. It needs a buffer of its own for its pixels.
   */
  async aside<T>(read: () => Promise<T>): Promise<T | null> {
    try {
      return await read();
    } catch (error) {
      console.error(error);
      return null;
    }
  }

  /** True while a step of the autofocus is under way. */
  measuring(): boolean {
    return this.running;
  }

  /** The end of the steps asked so far. */
  settled(): Promise<void> {
    return this.queue;
  }
}
