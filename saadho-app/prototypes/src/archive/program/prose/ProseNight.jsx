import { Ornament } from '../../../components/icons/Ornament.jsx';
import { Invocation } from '../../../components/program/prose/Invocation.jsx';
import { LampVoice } from '../../../components/program/prose/LampVoice.jsx';
import { ProseLetter } from '../../../components/program/prose/ProseLetter.jsx';
import './prose-night.css';

/**
 * Prose as a letter in the dark: MahaShivRatri is the Great Night, so the invitation is read on
 * the night surface, where the diya above Gurudev's words is the one light in the room
 * (LampVoice), warmer and wider than it can be on the paper. The header turns smoky over it.
 * The letter is signed off not with the wave but with the sacred line, written on as you reach
 * it, like a chant going on into the night. A stroke of the brush under the title sets it
 * apart from the letter's first words. Same props as ProsePlain.
 */
export function ProseNight({ quote, emblem, invocation, ...letter }) {
  const voice = quote && <LampVoice className="prose-night__voice" quote={quote} emblem={emblem} size="m" />;
  const signOff = invocation && <Invocation className="prose-night__invocation" text={invocation} />;
  const mark = <Ornament className="prose-night__rule" name="rule-m" />;
  return <ProseLetter {...letter} className="prose-night" surface="night" voice={voice} signOff={signOff} mark={mark} />;
}
