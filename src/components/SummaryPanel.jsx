import { STATUS } from '../lib/diff';

export default function SummaryPanel({ diff }) {
  const { counts, columns } = diff;
  const names = (state) => columns.filter((c) => c.state === state).map((c) => c.name).join('、');
  const notes = [
    names('added') && `増えた列: ${names('added')}`,
    names('removed') && `なくなった列: ${names('removed')}`,
    diff.duplicateKeys > 0 && `キーが重複しています（${diff.duplicateKeys}種類）。重複した行は、出てくる順に対応させています。`,
    diff.approximate && 'ちがいが多すぎるため、同じ行番号どうしを比べています。キーを選ぶと正しく対応づけられます。',
    !columns.some((c) => c.state === 'both') && '共通する見出しがないため、行を対応づけられません。',
  ].filter(Boolean);

  return (
    <div className="stack">
      <dl className="counts">
        {Object.entries(STATUS).map(([id, s]) => (
          <div key={id} className={`count st-${id}`}>
            <dt><span aria-hidden="true">{s.mark}</span> {s.label}</dt>
            <dd>{counts[id].toLocaleString()}<small>行</small></dd>
          </div>
        ))}
      </dl>
      <div className="ratio" aria-hidden="true">
        {Object.keys(STATUS).map((id) => counts[id] > 0 && <span key={id} className={`st-${id}`} style={{ flexGrow: counts[id] }} />)}
      </div>
      {notes.map((n) => <p key={n} className="note">{n}</p>)}
    </div>
  );
}
