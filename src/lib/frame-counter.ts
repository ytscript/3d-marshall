type Listener = (frame: number) => void;

const listeners = new Set<Listener>();
let current = 1;

/** Publishes the frame currently on the canvas (1-based). */
export function emitFrame(frame: number) {
  current = frame;
  listeners.forEach((l) => l(frame));
}

export function onFrameChange(listener: Listener) {
  listeners.add(listener);
  listener(current);
  return () => {
    listeners.delete(listener);
  };
}
