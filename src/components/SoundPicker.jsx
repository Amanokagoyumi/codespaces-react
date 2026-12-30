import { Button, useSound } from '@bruceblay/materia-ui';
import { SOUND_SETS, selectSounds } from '../lib/sounds';

const CHOICES = [{ id: null, name: '切' }, ...(SOUND_SETS.length > 1 ? SOUND_SETS : [{ ...SOUND_SETS[0], name: '入' }])];

/**
 * 効果音の切り替え。value は音の種類で、鳴らさないときは null。
 * ブラウザは操作の最中に作った音声しか鳴らさないので、選んだその場で一度鳴らす。
 */
export default function SoundPicker({ value, onChange }) {
  const { setEnabled, play } = useSound();
  return (
    <div className="setting" role="group" aria-label="効果音">
      <span>効果音</span>
      {CHOICES.map(({ id, name }) => (
        <Button
          key={name}
          size="sm"
          sound={false}
          aria-pressed={value === id}
          onClick={() => {
            setEnabled(id !== null);
            if (id === null) return;
            onChange(id);
            selectSounds(id);
            play('toggleOn');
          }}
        >
          {name}
        </Button>
      ))}
    </div>
  );
}
