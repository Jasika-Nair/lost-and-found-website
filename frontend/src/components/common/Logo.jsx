import Icon from './Icon.jsx';

export default function Logo({ text = 'Campus Lost & Found' }) {
  return (
    <span className="logo"><span className="logo-mark"><Icon name="tag" /></span>{text}</span>
  );
}
