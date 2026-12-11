/** Motion is on or paused. The choice lives on <html data-motion>, set before first paint by index.html. */
export const motionPaused = () => typeof document !== "undefined" && document.documentElement.dataset.motion === "paused";
