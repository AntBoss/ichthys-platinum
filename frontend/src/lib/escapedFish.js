// Fish released from the jewellery box migrate down the page and join the school around ZAIR.
// Kept for the whole visit; a page refresh starts afresh.
const migrants = [];
const listeners = new Set();

export const getMigrants = () => migrants;
export const inFlight = () => migrants.some((m) => !m.joined);

export const subscribe = (fn) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};

export const launchMigrants = (list) => {
  migrants.push(...list);
  listeners.forEach((fn) => fn());
};
