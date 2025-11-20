import { useState } from 'react';
import NoteCard from './components/NoteCard';
import NoteForm from './components/NoteForm';
import CategoryFilter from './components/CategoryFilter';
import LoginForm from './components/LoginForm';
import { useNotes } from './hooks/useNotes';
import { NotePayload } from './types/note';

const TOKEN_KEY = 'notes_auth_token';

function App() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) ?? '');
  const isAuthenticated = Boolean(token);

  const {
    notes,
    loading,
    error,
    filter,
    setFilter,
    categoryFilter,
    setCategoryFilter,
    createNote,
    updateNote,
    deleteNote,
    toggleArchive,
    addCategory,
    removeCategory
  } = useNotes(token);

  const handleCreate = async (payload: NotePayload) => {
    await createNote(payload);
  };

  const handleLogin = (issuedToken: string) => {
    localStorage.setItem(TOKEN_KEY, issuedToken);
    setToken(issuedToken);
  };

  const handleLogout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken('');
  };

  if (!isAuthenticated) {
    return (
      <main className="auth-shell">
        <section className="panel panel--auth">
          <h1>Sign in to Ensolvers Notes</h1>
          <p className="lead">Use the default admin credentials listed in the README.</p>
          <LoginForm onSuccess={handleLogin} />
        </section>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <section className="panel">
        <div className="panel__header">
          <h1>Ensolvers Notes</h1>
          <button className="btn btn--ghost logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
        <p className="lead">
          Phase 1 complete: create, edit, delete, archive, and categorize your notes.
        </p>

        <div className="filters" role="tablist" aria-label="Note filters">
          <button
            role="tab"
            className={`filter-chip ${filter === 'active' ? 'is-active' : ''}`}
            onClick={() => setFilter('active')}
          >
            Active
          </button>
          <button
            role="tab"
            className={`filter-chip ${filter === 'archived' ? 'is-active' : ''}`}
            onClick={() => setFilter('archived')}
          >
            Archived
          </button>
        </div>

        <CategoryFilter
          value={categoryFilter}
          onApply={(value) => setCategoryFilter(value.trim())}
          onClear={() => setCategoryFilter('')}
        />

        <div className="panel__section">
          <h2>Create a note</h2>
          <NoteForm submitLabel="Add note" onSubmit={handleCreate} />
        </div>
      </section>

      <section className="board" aria-live="polite">
        <header className="board__header">
          <h2>{filter === 'active' ? 'Active notes' : 'Archived notes'}</h2>
          <span className="board__count">{notes.length} items</span>
        </header>

        {error && <p className="notice notice--error">{error}</p>}
        {loading && <p className="notice">Loading notes...</p>}
        {!loading && !notes.length && !error && (
          <p className="notice">No {filter} notes yet. Create one to get started.</p>
        )}

        {notes.map((note) => (
          <NoteCard
            key={note.id}
            note={note}
            onEdit={updateNote}
            onDelete={deleteNote}
            onToggleArchive={toggleArchive}
            onAddCategory={addCategory}
            onRemoveCategory={removeCategory}
          />
        ))}
      </section>
    </main>
  );
}

export default App;
