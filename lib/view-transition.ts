export type TransitionHandle = {
  ready: Promise<void>;
  finished: Promise<void>;
  skipTransition: () => void;
};

type Environment = {
  reducedMotion: boolean;
  start?: (update: () => Promise<void>) => TransitionHandle;
  nextFrame: () => Promise<void>;
};

/** Animation must never be a prerequisite for opening a recipe. */
export function runViewTransition(update: () => void, environment: Environment): TransitionHandle | null {
  let applied = false;
  const applyOnce = () => {
    if (applied) return;
    applied = true;
    update();
  };
  if (environment.reducedMotion || !environment.start) {
    applyOnce();
    return null;
  }
  try {
    const handle = environment.start(async () => {
      applyOnce();
      await environment.nextFrame();
    });
    // Unsupported snapshots, hidden tabs, and interrupted animations are normal.
    void handle.ready.catch(() => {});
    void handle.finished.catch(() => {});
    return handle;
  } catch {
    applyOnce();
    return null;
  }
}
