const jobs: (() => void)[] = [];
let timer = 0;

const next = () => {
  clearTimeout(timer);
  if (!jobs.length) return;
  timer = window.setTimeout(() => {
    jobs.shift()?.();
    next();
  }, Math.max(200, 2600 - performance.now()));
};

/**
 * Work that would hold up a few frames, done one by one while nothing moves: the opening of the page is over, and
 * neither the page nor the pointer is on its way. Returns a way to call it off.
 */
export function atRest(job: () => void) {
  jobs.push(job);
  addEventListener('scroll', next, { passive: true });
  addEventListener('pointermove', next, { passive: true });
  next();
  return () => {
    const i = jobs.indexOf(job);
    if (i >= 0) jobs.splice(i, 1);
  };
}
