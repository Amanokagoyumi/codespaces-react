import { Avatar, AvatarImage, Button, Field, FieldLabel, Input, Window } from '@bruceblay/materia-ui';
import { useState } from 'react';
import { useOutletContext } from 'react-router';
import { CHARACTERS } from '../assets/characters';
import LeaveGuard from '../components/LeaveGuard';
import { NAME_MAX, cleanName } from '../lib/prefs';

const ICONS = [{ id: null }, ...CHARACTERS];

/** ユーザー情報の変更画面。「保存」を押すまでは下書きで、画面の上の表示には反映しない。 */
export default function UserPage() {
  const { prefs, save } = useOutletContext();
  const [name, setName] = useState(prefs.name);
  const [character, setCharacter] = useState(prefs.character);
  const dirty = cleanName(name) !== prefs.name || character !== prefs.character;

  const discard = () => {
    setName(prefs.name);
    setCharacter(prefs.character);
  };
  // 埋め込みの枠の中ではフォームの送信が止められることがあるので、<form> は使わない
  const submit = () => {
    const next = { name: cleanName(name), character };
    setName(next.name);
    save(next, 'ユーザー情報');
  };

  return (
    <Window role="region" className="user-page" aria-labelledby="user-title">
      <div className="stack">
        <h2 id="user-title">ユーザー情報</h2>
        <p className="muted">画面の上に表示する名前とアイコンです。このブラウザにだけ保存し、外部には送信しません。</p>
        <Field>
          <FieldLabel htmlFor="user-name">表示名（{NAME_MAX}文字まで）</FieldLabel>
          <Input
            id="user-name"
            value={name}
            maxLength={NAME_MAX}
            placeholder="ゲスト"
            autoComplete="off"
            onChange={(e) => setName(e.target.value)}
          />
        </Field>
        <fieldset>
          <legend>アイコン</legend>
          <div className="faces">
            {ICONS.map(({ id, image }, n) => (
              <label key={id} className="face">
                <input
                  type="radio"
                  name="character"
                  aria-label={image ? `アイコン ${n}` : 'アイコンなし'}
                  checked={character === id}
                  onChange={() => setCharacter(id)}
                />
                {image ? <Avatar size="sm"><AvatarImage src={image} alt="" /></Avatar> : 'なし'}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="row end">
          <span className={dirty ? 'dirty' : 'muted'} role="status">{dirty ? '未保存の変更があります' : '保存済み'}</span>
          <div className="row">
            <Button disabled={!dirty} onClick={discard}>破棄</Button>
            <Button className="primary" sound="save" disabled={!dirty} onClick={submit}>保存</Button>
          </div>
        </div>
      </div>
      <LeaveGuard when={dirty} onLeave={discard}>
        このまま移動すると、ユーザー情報の変更は破棄されます。
      </LeaveGuard>
    </Window>
  );
}
