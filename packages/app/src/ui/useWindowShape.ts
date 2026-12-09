/**
 * Whether the window is phone-sized, and in which direction it is short of
 * room. Two separate questions, because they want different answers.
 *
 * A short window cannot hold the strips and the slides at once. A phone in
 * landscape is about 400 points tall: the header costs 200 of them, the four
 * slides another 340, and the nine strips want 1000 and scroll. Those do not
 * fit in any arrangement, so something has to fold away.
 *
 * A narrow window has height to spare and no width. A phone in portrait is
 * about 390 points across, which is less than the header's seven controls,
 * less than a lane's label and its mode switches, and less than four slides
 * side by side. Nothing has to fold away there, but the chrome has to shrink
 * and the rows have to wrap, or they run off the right edge.
 *
 * Both thresholds are sizes rather than devices. A desktop window dragged
 * short or narrow has the same problem and gets the same answer, which also
 * means either can be checked without a simulator.
 */

import { useEffect, useState } from 'react';

/**
 * 620 rather than a round 600: an iPhone in landscape reports 402 and a small
 * laptop window sits near 600, so the line wants to be clear of both rather
 * than on top of one.
 */
export const SHORT_WINDOW = '(max-height: 620px)';

/**
 * The same number across. The widest phone in portrait is 440 points and the
 * narrowest iPad is 768, so anywhere between the two separates them; 620 keeps
 * the pair symmetrical and leaves a wide margin on both sides.
 */
export const NARROW_WINDOW = '(max-width: 620px)';

const useMediaQuery = (query: string): boolean => {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);

  useEffect(() => {
    const media = window.matchMedia(query);
    const update = (): void => setMatches(media.matches);
    // Read once on mount as well: rotating the device between the first render
    // and this effect would otherwise leave the answer a frame stale.
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [query]);

  return matches;
};

/** Too short to show the strips and the slides at once. */
export const useShortWindow = (): boolean => useMediaQuery(SHORT_WINDOW);

/** Too narrow for the full chrome, whatever the height. */
export const useNarrowWindow = (): boolean => useMediaQuery(NARROW_WINDOW);
