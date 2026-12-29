import { SKINS } from '../lib/skins';

/** 着せ替えの一覧。見本は実際の data-skin / data-tone で描くので、本体と必ず同じ見た目になる。 */
export default function Wardrobe({ look, onChange }) {
  return (
    <section className="drawer" aria-label="着せ替え">
      {SKINS.map((skin) => (
        <fieldset key={skin.id} className="rack">
          <legend>{skin.name}</legend>
          <div className="looks">
            {skin.tones.map((tone) => (
              <label key={tone.id} className="look">
                <input
                  type="radio"
                  name="look"
                  checked={look.skin === skin.id && look.tone === tone.id}
                  onChange={() => onChange({ skin: skin.id, tone: tone.id })}
                />
                <span className="mini" data-skin={skin.id} data-tone={tone.id} aria-hidden="true">
                  <span className="mini-panel">
                    <i className="mini-title" />
                    <i className="mini-line" />
                    <i className="mini-line st-added" />
                    <i className="mini-line st-changed" />
                  </span>
                </span>
                <span>{tone.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
    </section>
  );
}
