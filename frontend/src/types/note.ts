export type NoteStatus = 'active' | 'archived';

export interface Note {
  id: number;
  title: string;
  content: string;
  archived: boolean;
  tags: string[];
  categories: string[];
  updatedAt?: string;
}

export interface NotePayload {
  title: string;
  content: string;
  tags: string[];
}

export const noteStatus = (note: Note): NoteStatus => (note.archived ? 'archived' : 'active');
