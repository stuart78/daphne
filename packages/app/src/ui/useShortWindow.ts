/**
 * Whether the window is too short to hold the strips and the slides at once.
 *
 * A phone in landscape is about 400 points tall. The header costs 200 of them,
 * the four slides another 340, and the nine strips want 1000 and scroll. Those
 * do not fit in any arrangement, so something has to fold away, and this is
 * what decides when to fold it by default.
 *
 * The threshold is a height rather than a device. A desktop window dragged
 * short has the same problem and gets the same answer, which also means the
 * behaviour can be checked without a simulator.
 */

import { useEffect, useState } from 'react';

/**
 * 620 rather than a round 600: an iPhone in landscape reports 402 and a small
 * laptop window sits near 600, so the line wants to be clear of both rather
 * than on top of one.
 */
export const SHORT_WINDOW = '(max-height: 620px)';

export const useShortWindow = (): boolean => {
  const [short, setShort] = useState(() => window.matchMedia(SHORT_WINDOW).matches);

  useEffect(() => {
    const query = window.matchMedia(SHORT_WINDOW);
    const update = (): void => setShort(query.matches);
    // Read once on mount as well: rotating the device between the first render
    // and this effect would otherwise leave the answer a frame stale.
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  return short;
};
