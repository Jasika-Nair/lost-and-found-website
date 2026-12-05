import ItemGrid from './ItemGrid.jsx';

export default function SimilarItems({ items }) {
  if (!items?.length) return null;
  return (
    <section className="mt-5">
      <h2 className="mb-3">Similar items</h2>
      <ItemGrid items={items} />
    </section>
  );
}
