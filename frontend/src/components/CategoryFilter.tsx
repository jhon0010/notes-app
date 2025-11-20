import { FormEvent, useEffect, useState } from 'react';

type Props = {
  value: string;
  onApply: (value: string) => void;
  onClear: () => void;
};

function CategoryFilter({ value, onApply, onClear }: Props) {
  const [input, setInput] = useState(value);

  useEffect(() => {
    setInput(value);
  }, [value]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onApply(input.trim());
  };

  const handleClear = () => {
    setInput('');
    onClear();
  };

  return (
    <form className="category-filter" onSubmit={handleSubmit}>
      <label>
        Filter by category
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="e.g., work"
        />
      </label>
      <div className="category-filter__actions">
        <button type="submit" className="btn btn--ghost">
          Apply
        </button>
        {value && (
          <button type="button" className="btn btn--ghost" onClick={handleClear}>
            Clear
          </button>
        )}
      </div>
    </form>
  );
}

export default CategoryFilter;
