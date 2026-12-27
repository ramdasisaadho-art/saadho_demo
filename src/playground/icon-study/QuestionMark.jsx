import { Ornament } from '#components/icons/Ornament.jsx';

export function QuestionMark({ art, size }) {
  if (!art) return <Ornament name="flame" />;
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 32 32" fill="currentColor">
      <path d={art.ink} fillRule="evenodd" />
      <path d={art.gold} fill="var(--pigment-gold)" />
    </svg>
  );
}
