import { useEffect } from 'react';
import { useFetched } from '#lib/useFetched.js';
import { useShare } from './useShare.js';

// Only for someone who shares
const importPanel = () => import('./SharePanel.jsx');

/**
 * Sharing a talk, or a line of it (useShare.js), wherever it is watched. Returns
 *   share(button, line)
 *   near()         a hand comes near what shares: its panel is fetched
 *   panel(second)  the panel, to be drawn, while it is wanted. second: where the film is
 */
export function useSharing(talk) {
  const { share, asked, end } = useShare(talk);
  const [SharePanel, near] = useFetched(importPanel);
  useEffect(() => {
    if (asked) near();
  }, [asked, near]);
  const panel = (second) => asked && SharePanel && <SharePanel key={asked.line?.at ?? 'talk'} talk={talk} {...asked} second={second} onEnd={end} />;
  return { share, near, panel };
}
