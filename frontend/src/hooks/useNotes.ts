import { useCallback, useEffect, useMemo, useState } from 'react';
import { Note, NotePayload, NoteStatus } from '../types/note';
import { NoteService } from '../services/noteService';

export function useNotes(token: string) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<NoteStatus>('active');
  const [categoryFilter, setCategoryFilter] = useState('');
  const enabled = Boolean(token);

  const service = useMemo(() => new NoteService(token), [token]);

  const fetchNotes = useCallback(async (
    targetFilter: NoteStatus = filter,
    targetCategory: string = categoryFilter
  ) => {
    setLoading(true);
    try {
      const normalizedCategory = targetCategory.trim();
      const data = await service.list(
        targetFilter === 'archived',
        normalizedCategory ? normalizedCategory : undefined
      );
      setNotes(data);
      setError('');
    } catch (err) {
      setError('Unable to load notes. Ensure the backend API is running.');
    } finally {
      setLoading(false);
    }
  }, [filter, categoryFilter, service]);

  useEffect(() => {
    if (!enabled) {
      setNotes([]);
      setError('');
      setLoading(false);
      return;
    }
    fetchNotes();
  }, [fetchNotes, enabled]);

  const createNote = useCallback(async (payload: NotePayload) => {
    await service.create({ ...payload, archived: false });
    if (filter !== 'active') {
      setFilter('active');
    } else {
      if (enabled) {
        await fetchNotes('active', categoryFilter);
      }
    }
  }, [fetchNotes, filter, categoryFilter, enabled, service]);

  const updateNote = useCallback(async (id: number, payload: NotePayload) => {
    await service.update(id, payload);
    await fetchNotes(filter, categoryFilter);
  }, [fetchNotes, filter, categoryFilter, service]);

  const deleteNote = useCallback(async (id: number) => {
    await service.remove(id);
    await fetchNotes(filter, categoryFilter);
  }, [fetchNotes, filter, categoryFilter, service]);

  const toggleArchive = useCallback(async (id: number, archived: boolean) => {
    if (archived) {
      await service.archive(id);
    } else {
      await service.unarchive(id);
    }
    await fetchNotes(filter, categoryFilter);
  }, [fetchNotes, filter, categoryFilter, service]);

  const addCategory = useCallback(async (id: number, category: string) => {
    await service.addCategory(id, category);
    await fetchNotes(filter, categoryFilter);
  }, [fetchNotes, filter, categoryFilter, service]);

  const removeCategory = useCallback(async (id: number, category: string) => {
    await service.removeCategory(id, category);
    await fetchNotes(filter, categoryFilter);
  }, [fetchNotes, filter, categoryFilter, service]);

  return {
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
  };
}
