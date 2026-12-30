import { Avatar, AvatarImage } from '@bruceblay/materia-ui';

/** ドット絵はくっきり、取り込んだ画像（own）はなめらかに縮めて出す。 */
export default function UserIcon({ src, own }) {
  return <Avatar size="sm"><AvatarImage src={src} alt="" style={own ? { imageRendering: 'auto' } : undefined} /></Avatar>;
}
