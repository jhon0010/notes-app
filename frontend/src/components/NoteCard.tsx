import { useState } from 'react';
import NoteForm from './NoteForm';
import CategoryManager from './CategoryManager';
import { Note, NotePayload, noteStatus } from '../types/note';

type Props = {
  note: Note;
  onEdit: (id: number, payload: NotePayload) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  onToggleArchive: (id: number, archived: boolean) => Promise<void>;
  onAddCategory: (id: number, category: string) => Promise<void>;
  onRemoveCategory: (id: number, category: string) => Promise<void>;
};

function NoteCard({
  note,
  onEdit,
  onDelete,
  onToggleArchive,
  onAddCategory,
  onRemoveCategory
}: Props) {
  const [isEditing, setIsEditing] = useState(false);

  const handleEdit = async (payload: NotePayload) => {
    await onEdit(note.id, payload);
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <article className="note-card note-card--editing">
        <h2>Edit note</h2>
        <NoteForm
          initialValue={{ title: note.title, content: note.content, tags: note.tags }}
          submitLabel="Update note"
          onSubmit={handleEdit}
          onCancel={() => setIsEditing(false)}
        />
      </article>
    );
  }

  return (
    <article className="note-card" aria-label={note.title}>
      <header className="note-card__header">
        <div>
          <h2>{note.title}</h2>
          <p className="note-card__meta">{note.updatedAt ? new Date(note.updatedAt).toLocaleString() : 'Draft'}</p>
        </div>
        <span className={`note-card__status note-card__status--${noteStatus(note)}`}>
          {noteStatus(note)}
        </span>
      </header>
      <p>{note.content}</p>
      <div className="note-card__categories">
        <h3>Categories</h3>
        <CategoryManager
          categories={note.categories}
          onAdd={(category) => onAddCategory(note.id, category)}
          onRemove={(category) => onRemoveCategory(note.id, category)}
        />
      </div>
      <footer className="note-card__tags">
        {note.tags.length
          ? note.tags.map((tag) => (
              <span key={tag} className="note-card__tag">
                #{tag}
              </span>
            ))
          : <span className="note-card__tag note-card__tag--muted">No tags yet</span>}
      </footer>
      <div className="note-card__actions">
        <button className="btn btn--ghost" onClick={() => setIsEditing(true)}>
          Edit
        </button>
        <button
          className="btn btn--ghost"
          onClick={() => onToggleArchive(note.id, !note.archived)}
        >
          {note.archived ? 'Unarchive' : 'Archive'}
        </button>
        <button className="btn btn--danger" onClick={() => onDelete(note.id)}>
          Delete
        </button>
      </div>
    </article>
  );
}

export default NoteCard;
