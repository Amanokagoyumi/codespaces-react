import { useOutletContext } from 'react-router';
import PartGrid from '../components/PartGrid';

export default function ViewPage() {
  const { prefs: { layout }, renderPart } = useOutletContext();
  return (
    <>
      <PartGrid layout={layout} renderPart={renderPart} />
      {!layout.parts.length && <p className="empty">部品がありません。「レイアウト変更」から追加してください。</p>}
    </>
  );
}
