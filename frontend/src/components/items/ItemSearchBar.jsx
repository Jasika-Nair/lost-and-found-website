import { useEffect, useState } from 'react';
import Icon from '../common/Icon.jsx';

export default function ItemSearchBar({ initial = '', onSearch, large }) {
  const [text, setText] = useState(initial);
  useEffect(() => {
    setText(initial);
  }, [initial]);
  return (
    <form role="search" className={`search-bar ${large ? 'large' : ''}`} onSubmit={(e) => { e.preventDefault(); onSearch(text.trim()); }}>
      <Icon name="search" />
      <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Try wallet, headphones, bottle" aria-label="Search found items" />
      <button type="submit" className="btn btn-primary">Search</button>
    </form>
  );
}
