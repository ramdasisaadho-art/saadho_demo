import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { PanelAction } from '#forms/PanelAction.jsx';

/**
 * The line's button. Its words are the slide's own ("Donate to Annadanam"), and once one is asked who one is, "Offer Dāna"; each gives way to the
 * next in one place, so the button keeps its width. all: every label it may have;  label: the one it has now
 */
export function LineButton({ all, label, busy, sending, ref, ...rest }) {
  return (
    <PanelAction
      ref={ref}
      type="submit"
      className="panel-action"
      busy={busy}
      sending={sending}
      face={label}
      faces={Object.fromEntries([...new Set(all)].map((one) => [one, { label: one, icon: <ArrowIcon /> }]))}
      {...rest}
    />
  );
}
