import api from './axios';
import type { Note, NoteInput } from '../types/note';

export const fetchNotes = async (): Promise<Note[]> => {
  const res = await api.get<{ notes: Note[] }>('/notes');
  return res.data.notes;
};

export const fetchNote = async (id: string): Promise<Note> => {
  const res = await api.get<{ note: Note }>(`/notes/${id}`);
  return res.data.note;
};

export const createNote = async (data: NoteInput): Promise<Note> => {
  const res = await api.post<{ note: Note }>('/notes', data);
  return res.data.note;
};

export const updateNote = async (id: string, data: NoteInput): Promise<Note> => {
  const res = await api.put<{ note: Note }>(`/notes/${id}`, data);
  return res.data.note;
};
