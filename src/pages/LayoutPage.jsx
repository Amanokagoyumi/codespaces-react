import { useOutletContext } from 'react-router';
import LayoutEditor from '../components/LayoutEditor';
import LeaveGuard from '../components/LeaveGuard';

export default function LayoutPage() {
  const { prefs: { layout }, draft, setDraft, save, renderPart } = useOutletContext();
  const discard = () => setDraft(null);
  return (
    <>
      <LayoutEditor
        draft={draft ?? layout}
        dirty={draft !== null}
        onDraft={(next) => setDraft(JSON.stringify(next) === JSON.stringify(layout) ? null : next)}
        onDiscard={discard}
        onSave={() => {
          save({ layout: draft }, 'レイアウト');
          discard();
        }}
        renderPart={renderPart}
      />
      <LeaveGuard when={draft !== null} onLeave={discard}>
        このまま移動すると、レイアウトの変更は破棄されます。
      </LeaveGuard>
    </>
  );
}
