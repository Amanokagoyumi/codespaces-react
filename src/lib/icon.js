import { CHARACTERS } from '../assets/characters';

/** 取り込んだ画像を選んでいるときの、prefs.character の値。 */
export const OWN_ICON = 'own';

const SIZE = 128; // 画面には48pxで出す。高精細な画面でもぼやけない大きさ
const MAX_BYTES = 20 * 1024 * 1024;
const MAX_LENGTH = 200_000; // 保存する文字数の上限。128pxのPNGなら必ず収まる

/** 保存データにある画像を確かめる。この画面で作った形のもの以外は使わない。 */
export const cleanIcon = (image) =>
  (typeof image === 'string' && image.length <= MAX_LENGTH && /^data:image\/png;base64,[\w+/]+=*$/.test(image) ? image : null);

export const iconSrc = (character, ownIcon) =>
  (character === OWN_ICON ? ownIcon : CHARACTERS.find((c) => c.id === character)?.image ?? null);

const readAsDataUrl = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = () => reject(reader.error);
  reader.readAsDataURL(file);
});

/**
 * 画像ファイルの中央を正方形に切り抜き、小さなPNGにする。
 * 描き直すので、写真に入っている撮影場所などの情報は残らない。
 */
export async function fileToIcon(file) {
  if (file.size > MAX_BYTES) throw new Error('画像が大きすぎます。20MBまでの画像を選んでください。');
  try {
    const image = new Image();
    image.src = await readAsDataUrl(file);
    await image.decode();
    const side = Math.min(image.naturalWidth, image.naturalHeight);
    const canvas = document.createElement('canvas');
    canvas.width = SIZE;
    canvas.height = SIZE;
    const context = canvas.getContext('2d');
    context.imageSmoothingQuality = 'high';
    context.drawImage(image, (image.naturalWidth - side) / 2, (image.naturalHeight - side) / 2, side, side, 0, 0, SIZE, SIZE);
    const icon = cleanIcon(canvas.toDataURL('image/png'));
    if (!side || !icon) throw new Error('空の画像');
    return icon;
  } catch {
    throw new Error('画像を読み込めませんでした。PNGやJPEGなどの画像を選んでください。');
  }
}
