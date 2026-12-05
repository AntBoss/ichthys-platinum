// Fish that swim out of the jewellery box later join the school around ZAIR in the footer.
// Kept for the whole visit; a page refresh starts afresh.
let pending = 0;
let joined = 0;

export const releaseFish = (n) => {
  pending += n;
};

export const collectFish = () => {
  const n = pending;
  pending = 0;
  joined += n;
  return n;
};

export const joinedFish = () => joined;
