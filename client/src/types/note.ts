export interface Note {
  _id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface NoteInput {
  title: string;
  content: string;
}

export type SortOption = 'newest' | 'oldest' | 'title';
export type RangeOption = 'all' | 'today' | 'week' | 'month';

export interface NotesQuery {
  search: string;
  sort: SortOption;
  range: RangeOption;
  page: number;
  limit: number;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface NotesPage {
  notes: Note[];
  pagination: Pagination;
}
