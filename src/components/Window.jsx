/** 枠つきのウィンドウ。質感は着せ替えの CSS 変数で決まる。 */
export default function Window({ as: Tag = 'section', className = '', ...rest }) {
  return <Tag className={`window ${className}`} {...rest} />;
}
