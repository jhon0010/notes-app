import { FormEvent, useState } from 'react';
import { NotePayload } from '../types/note';

export type NoteFormProps = {
  initialValue?: NotePayload;
  submitLabel?: string;
  onSubmit: (payload: NotePayload) => Promise<void> | void;
  onCancel?: () => void;
};

const emptyPayload: NotePayload = {
  title: '',
  content: '',
  tags: []
};

const toInput = (tags: string[]) => tags.join(', ');
const toArray = (tags: string) =>
  tags
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);

function NoteForm({ initialValue = emptyPayload, submitLabel = 'Save note', onSubmit, onCancel }: NoteFormProps) {
  const [title, setTitle] = useState(initialValue.title);
  const [content, setContent] = useState(initialValue.content);
  const [tags, setTags] = useState(toInput(initialValue.tags));
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit({ title, content, tags: toArray(tags) });
      if (initialValue === emptyPayload) {
        setTitle('');
        setContent('');
        setTags('');
      } else if (onCancel) {
        onCancel();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="note-form" onSubmit={handleSubmit}>
      <label>
        Title
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="e.g., Sprint demo"
          required
        />
      </label>
      <label>
        Content
        <textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          rows={3}
          placeholder="Describe the work to be done..."
          required
        />
      </label>
      <label>
        Tags (comma separated)
        <input
          value={tags}
          onChange={(event) => setTags(event.target.value)}
          placeholder="productivity, urgent"
        />
      </label>
      <div className="note-form__actions">
        {onCancel && (
          <button type="button" className="btn btn--ghost" onClick={onCancel} disabled={submitting}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn" disabled={submitting}>
          {submitLabel}
        </button>
      </div>
    </form>
  );
}

export default NoteForm;
