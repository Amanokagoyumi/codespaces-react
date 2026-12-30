const RULES = [
  { id: 'trim', label: '前後の空白のちがいを無視' },
  { id: 'ignoreCase', label: '大文字と小文字のちがいを無視' },
  { id: 'ignoreWidth', label: '全角と半角のちがいを無視' },
];

export default function RulesPanel({ common, keys, onKeys, rules, onRules, onSwap }) {
  const toggle = (name) => onKeys(keys.includes(name) ? keys.filter((k) => k !== name) : [...keys, name]);
  return (
    <div className="stack">
      <fieldset>
        <legend>同じ行とみなす列（キー）</legend>
        <div className="chips">
          {common.map((name) => (
            <label key={name} className="chip">
              <input type="checkbox" checked={keys.includes(name)} onChange={() => toggle(name)} />
              {name}
            </label>
          ))}
        </div>
        <p className="muted">
          {keys.length
            ? 'キーが同じ行どうしを比べます。行の順番が変わっていても構いません。'
            : 'キーを選んでいないので、行の並び順で比べます。'}
        </p>
      </fieldset>
      <fieldset>
        <legend>細かいちがいの扱い</legend>
        {RULES.map((r) => (
          <label key={r.id} className="check">
            <input type="checkbox" checked={rules[r.id]} onChange={(e) => onRules({ ...rules, [r.id]: e.target.checked })} />
            {r.label}
          </label>
        ))}
      </fieldset>
      <div><button type="button" onClick={onSwap}>新旧を入れ替える</button></div>
    </div>
  );
}
