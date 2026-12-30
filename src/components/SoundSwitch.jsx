import { Switch, useSound } from '@bruceblay/materia-ui';

/** ブラウザは操作の最中に作った音声しか鳴らさないので、オンにしたその場で一度鳴らす。 */
export default function SoundSwitch({ checked }) {
  const { setEnabled, play } = useSound();
  return (
    <Switch
      aria-label="効果音"
      checked={checked}
      offLabel="切"
      onLabel="入"
      sound={false}
      onCheckedChange={(next) => {
        setEnabled(next);
        if (next) play('toggleOn');
      }}
    />
  );
}
