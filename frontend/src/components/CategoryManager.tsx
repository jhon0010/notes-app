import { FormEvent, useState } from 'react';

type Props = {
  categories: string[];
  onAdd: (category: string) => Promise<void>;
  onRemove: (category: string) => Promise<void>;
};

function CategoryManager({ categories, onAdd, onRemove }: Props) {
  const [value, setValue] = useState('');
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const normalized = value.trim();
    if (!normalized) {
      return;
    }
    setAdding(true);
    setError('');
    try {
      await onAdd(normalized);
      setValue('');
    } catch (err) {
      setError('Unable to add category. Please try again.');
    } finally {
      setAdding(false);
    }
  };

  const handleRemove = async (category: string) => {
    setRemoving(category);
    setError('');
    try {
      await onRemove(category);
    } catch (err) {
      setError('Unable to remove category. Please try again.');
    } finally {
      setRemoving('');
    }
  };

  return (
    <div className="category-manager">
      <div className="category-manager__list">
        {categories.length ? (
          categories.map((category) => (
            <span key={category} className="category-pill">
              {category}
              <button
                type="button"
                aria-label={`Remove category ${category}`}
                onClick={() => handleRemove(category)}
                disabled={removing === category || adding}
              >
                x
              </button>
            </span>
          ))
        ) : (
          <span className="category-pill category-pill--muted">No categories yet</span>
        )}
      </div>
      <form className="category-manager__form" onSubmit={handleSubmit}>
        <input
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Add category"
          disabled={adding}
        />
        <button type="submit" className="btn btn--ghost" disabled={adding || !value.trim()}>
          Add
        </button>
      </form>
      {error && <p className="category-manager__error">{error}</p>}
    </div>
  );
}

export default CategoryManager;
