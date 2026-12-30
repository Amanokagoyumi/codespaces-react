import { Button, Field, FieldLabel, Input, Window, playSound } from '@bruceblay/materia-ui';
import { useRef, useState } from 'react';
import { useOutletContext } from 'react-router';
import { CHARACTERS } from '../assets/characters';
import LeaveGuard from '../components/LeaveGuard';
import UserIcon from '../components/UserIcon';
import { OWN_ICON, fileToIcon } from '../lib/icon';
import { NAME_MAX, cleanName } from '../lib/prefs';

const ICONS = [{ id: null, label: 'アイコンなし' }, ...CHARACTERS.map((c, n) => ({ ...c, label: `アイコン ${n + 1}` }))];

/** ユーザー情報の変更画面。「保存」を押すまでは下書きで、画面の上の表示には反映しない。 */
export default function UserPage() {
  const { prefs, save } = useOutletContext();
  const [name, setName] = useState(prefs.name);
  const [character, setCharacter] = useState(prefs.character);
  const [ownIcon, setOwnIcon] = useState(prefs.ownIcon);
  const [error, setError] = useState('');
  const input = useRef(null);
  const icons = ownIcon ? [{ id: OWN_ICON, image: ownIcon, label: '取り込んだ画像' }, ...ICONS] : ICONS;
  const dirty = cleanName(name) !== prefs.name || character !== prefs.character || ownIcon !== prefs.ownIcon;

  const discard = () => {
    setName(prefs.name);
    setCharacter(prefs.character);
    setOwnIcon(prefs.ownIcon);
    setError('');
  };
  const importIcon = async (file) => {
    try {
      setOwnIcon(await fileToIcon(file));
      setCharacter(OWN_ICON);
      setError('');
    } catch (e) {
      playSound('error');
      setError(e.message);
    }
  };
  const removeIcon = () => {
    setOwnIcon(null);
    if (character === OWN_ICON) setCharacter(prefs.character === OWN_ICON ? null : prefs.character);
  };
  // 埋め込みの枠の中ではフォームの送信が止められることがあるので、<form> は使わない
  const submit = () => {
    const next = { name: cleanName(name), character, ownIcon };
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
            {icons.map(({ id, image, label }) => (
              <label key={id} className="face">
                <input
                  type="radio"
                  name="character"
                  aria-label={label}
                  checked={character === id}
                  onChange={() => setCharacter(id)}
                />
                {image ? <UserIcon src={image} own={id === OWN_ICON} /> : 'なし'}
              </label>
            ))}
          </div>
          <div className="row import-icon">
            <Button onClick={() => input.current.click()}>画像を取り込む</Button>
            {ownIcon && <Button onClick={removeIcon}>取り込んだ画像を削除</Button>}
            <input
              ref={input}
              type="file"
              accept="image/*"
              hidden
              aria-label="アイコンの画像ファイル"
              onChange={(e) => {
                if (e.target.files.length) importIcon(e.target.files[0]);
                e.target.value = '';
              }}
            />
          </div>
          <p className="muted">画像は中央を正方形に切り抜いて使います。</p>
          {error && <p className="warn" role="alert">{error}</p>}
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
