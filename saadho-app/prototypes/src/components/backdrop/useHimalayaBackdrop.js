import { useEffect } from 'react';

/**
 * Sets the page in the Himalayas (himalayaBg.js, from saadho-animations): a scene fixed
 * behind the page that descends as you scroll, from the snow peaks and clouds through the
 * foothills to the deodar forest, and ends at dusk on the footer, whose ridge carries the
 * ashram among its cedars with the lamp lit. It runs on the browser's own scroll where it
 * can; under reduced motion it holds still and only its light changes.
 *
 * options: null (no backdrop), or { dusk: 'warm' | 'alpenglow', veil: 0–1 (how much the
 *   scene softens mid-page, for reading) }
 * Its code is fetched only when a page asks for it. The page keeps its sections clear
 * where the mountains should show, and leaves room above the footer for the ridge. A dark
 * section marked data-hbg-night brings night over the scene as it passes (the land turns to
 * its evening and darkens into silhouette, then lifts again); it must be on the page when the
 * scene mounts.
 */
export function useHimalayaBackdrop(options) {
  const on = Boolean(options);
  const dusk = options?.dusk;
  const veil = options?.veil;
  useEffect(() => {
    if (!on) return;
    let bg = null;
    let gone = false;
    import('./himalayaBg.js').then(({ default: HimalayaBg }) => {
      // It finds the footer itself (the page's last <footer>) and draws the ridge on it
      if (!gone) bg = HimalayaBg.mount(document.body, { dusk, veil });
    });
    return () => {
      gone = true;
      bg?.destroy();
    };
  }, [on, dusk, veil]);
}
