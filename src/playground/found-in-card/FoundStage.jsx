import { parse } from 'yaml';
import page from '/content/site/talks.yaml?raw';
import { FoundStage as Stage } from '../tools/shared/FoundStage.jsx';
import finds from './finds.json';
import './found-stage.css';

const words = parse(page);

/**
 * What a search finds, in one of the designs, as the page would show it.
 * asked: the words (finds.json);  opened: which of the cards is open, from 0: pressed as a hand would
 * only:  no more than so many cards
 */
export function FoundStage({ Finds, asked, opened, only }) {
  return (
    <Stage
      finds={finds}
      words={words}
      resume
      asked={asked}
      only={only && Array.from({ length: Math.min(only, finds.answers[asked].list.length) }, (_, n) => n)}
      opens=".more-sign"
      opened={opened}
      className="found-stage"
      render={(answer, talk) => <Finds key={asked} answer={answer} talk={talk} most={answer.list.length} within={null} showMore={() => {}} choose={() => {}} />}
    />
  );
}
