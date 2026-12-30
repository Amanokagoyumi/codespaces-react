import { Button, Checkbox } from '@bruceblay/materia-ui';
const RULES = [
  { id: 'trim', label: '前後の空白のちがいを無視' },
  { id: 'ignoreCase', label: '大文字と小文字のちがいを無視' },
  { id: 'ignoreWidth', label: '全角と半角のちがいを無視' },
];

export default function RulesPart({ common, keys, onKeys, rules, onRules, onSwap }) {
  const toggle = (name) => onKeys(keys.includes(name) ? keys.filter((k) => k !== name) : [...keys, name]);
  return (
    <div className="stack">
      <fieldset>
        <legend>同じ行とみなす列（キー）</legend>
        <div className="chips">
          {common.map((name) => (
            <Checkbox key={name} className="chip" checked={keys.includes(name)} onCheckedChange={() => toggle(name)}>{name}</Checkbox>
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
          <div key={r.id}><Checkbox checked={rules[r.id]} onCheckedChange={(on) => onRules({ ...rules, [r.id]: on })}>{r.label}</Checkbox></div>
        ))}
      </fieldset>
      <div><Button onClick={onSwap}>新旧を入れ替える</Button></div>
    </div>
  );
}
