import type { QueryFilter } from 'mongoose';
import type { INote } from '../models/Note';

export const SORT_OPTIONS = ['newest', 'oldest', 'title'] as const;
export const RANGE_OPTIONS = ['all', 'today', 'week', 'month'] as const;

export type SortOption = (typeof SORT_OPTIONS)[number];
export type RangeOption = (typeof RANGE_OPTIONS)[number];

export interface ListOptions {
  search: string;
  page: number;
  limit: number;
  sort: SortOption;
  range: RangeOption;
}

const DEFAULT_LIMIT = 12;
const MAX_LIMIT = 50;
const MAX_SEARCH_LENGTH = 100;
const DAY_IN_MS = 24 * 60 * 60 * 1000;

// query values can be strings, arrays or objects, we only accept plain strings
const getString = (value: unknown): string | undefined =>
  typeof value === 'string' ? value : undefined;

const toPositiveInt = (value: string | undefined, fallback: number): number | null => {
  if (value === undefined || value === '') return fallback;
  if (!/^\d+$/.test(value)) return null;

  const number = Number(value);
  return number >= 1 ? number : null;
};

// stops characters like ( or * in the search text from acting as a regex
const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// returns the clean options, or an error message string if something is wrong
export const parseListQuery = (query: unknown): ListOptions | string => {
  const raw = (query ?? {}) as Record<string, unknown>;

  // ?search=a&search=b gives an array, which we do not accept
  const hasWrongType = ['search', 'page', 'limit', 'sort', 'range'].some(
    (key) => raw[key] !== undefined && typeof raw[key] !== 'string'
  );
  if (hasWrongType) return 'Query values must be plain text';

  const search = (getString(raw.search) ?? '').trim();
  if (search.length > MAX_SEARCH_LENGTH) {
    return `Search must be ${MAX_SEARCH_LENGTH} characters or less`;
  }

  const page = toPositiveInt(getString(raw.page), 1);
  if (page === null) return 'Page must be a positive number';

  const limit = toPositiveInt(getString(raw.limit), DEFAULT_LIMIT);
  if (limit === null || limit > MAX_LIMIT) {
    return `Limit must be a number between 1 and ${MAX_LIMIT}`;
  }

  const sort = getString(raw.sort) ?? 'newest';
  if (!SORT_OPTIONS.includes(sort as SortOption)) {
    return `Sort must be one of: ${SORT_OPTIONS.join(', ')}`;
  }

  const range = getString(raw.range) ?? 'all';
  if (!RANGE_OPTIONS.includes(range as RangeOption)) {
    return `Range must be one of: ${RANGE_OPTIONS.join(', ')}`;
  }

  return { search, page, limit, sort: sort as SortOption, range: range as RangeOption };
};

const getRangeStart = (range: RangeOption, now: Date): Date | null => {
  if (range === 'today') {
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }
  if (range === 'week') return new Date(now.getTime() - 7 * DAY_IN_MS);
  if (range === 'month') return new Date(now.getTime() - 30 * DAY_IN_MS);
  return null;
};

export const buildNoteFilter = (
  userId: string,
  options: ListOptions,
  now: Date = new Date()
): QueryFilter<INote> => {
  const filter: QueryFilter<INote> = { user: userId };

  if (options.search) {
    const pattern = new RegExp(escapeRegExp(options.search), 'i');
    filter.$or = [{ title: pattern }, { content: pattern }];
  }

  const since = getRangeStart(options.range, now);
  if (since) {
    filter.updatedAt = { $gte: since };
  }

  return filter;
};

// _id is added last so notes with the same value keep a stable order between pages
export const getSortOrder = (sort: SortOption): Record<string, 1 | -1> => {
  if (sort === 'oldest') return { updatedAt: 1, _id: 1 };
  if (sort === 'title') return { title: 1, _id: 1 };
  return { updatedAt: -1, _id: -1 };
};
