import { useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useDebounce } from '../hooks/useDebounce';
import { fetchNotes } from '../api/notesApi';
import { getErrorMessage } from '../utils/getErrorMessage';
import Loader from '../components/Loader';
import NoteCard from '../components/NoteCard';
import NotesToolbar from '../components/NotesToolbar';
import Pagination from '../components/Pagination';
import type { Note, Pagination as PaginationInfo, RangeOption, SortOption } from '../types/note';

const PAGE_SIZE = 12;

export default function Dashboard(): ReactElement {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [notes, setNotes] = useState<Note[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  const [search, setSearch] = useState<string>('');
  const [range, setRange] = useState<RangeOption>('all');
  const [sort, setSort] = useState<SortOption>('newest');
  const [page, setPage] = useState<number>(1);

  // we search after the person stops typing, not on every key press
  const debouncedSearch = useDebounce(search.trim());

  // a new search should start again from the first page
  const [lastSearch, setLastSearch] = useState<string>(debouncedSearch);
  if (lastSearch !== debouncedSearch) {
    setLastSearch(debouncedSearch);
    setPage(1);
  }

  useEffect(() => {
    let ignore = false;

    const loadNotes = async (): Promise<void> => {
      setLoading(true);
      setError('');

      try {
        const data = await fetchNotes({
          search: debouncedSearch,
          sort,
          range,
          page,
          limit: PAGE_SIZE,
        });
        if (ignore) return;
        setNotes(data.notes);
        setPagination(data.pagination);
      } catch (err) {
        if (!ignore) setError(getErrorMessage(err));
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    void loadNotes();

    return () => {
      ignore = true;
    };
  }, [debouncedSearch, sort, range, page]);

  const hasFilters = search.trim() !== '' || range !== 'all' || sort !== 'newest';

  const handleRangeChange = (value: RangeOption): void => {
    setRange(value);
    setPage(1);
  };

  const handleSortChange = (value: SortOption): void => {
    setSort(value);
    setPage(1);
  };

  const handleClear = (): void => {
    setSearch('');
    setRange('all');
    setSort('newest');
    setPage(1);
  };

  const handlePageChange = (nextPage: number): void => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = (): void => {
    logout();
    navigate('/login');
  };

  const initial = (user?.name ?? '?').charAt(0).toUpperCase();
  const total = pagination?.total ?? 0;
  const showFirstLoader = loading && notes.length === 0 && !error;

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-left">
          <span className="avatar" aria-hidden="true">
            {initial}
          </span>
          <div>
            <h1 className="dashboard-title">My Notes</h1>
            <p className="dashboard-user">Hi, {user?.name}</p>
          </div>
        </div>

        <div className="dashboard-actions">
          <button type="button" className="btn btn-primary" onClick={() => navigate('/notes/new')}>
            + New Note
          </button>
          <button type="button" className="btn btn-secondary" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </header>

      <NotesToolbar
        search={search}
        range={range}
        sort={sort}
        hasFilters={hasFilters}
        onSearchChange={setSearch}
        onRangeChange={handleRangeChange}
        onSortChange={handleSortChange}
        onClear={handleClear}
      />

      {showFirstLoader && <Loader label="Loading your notes..." />}

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && notes.length === 0 && !hasFilters && (
        <div className="empty-state">
          <div className="empty-planet" aria-hidden="true" />
          <h2>No notes yet</h2>
          <p>Capture your first idea. It only takes a few seconds.</p>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/notes/new')}>
            Create your first note
          </button>
        </div>
      )}

      {!loading && !error && notes.length === 0 && hasFilters && (
        <div className="empty-state">
          <div className="empty-planet" aria-hidden="true" />
          <h2>No matching notes</h2>
          <p>Nothing matches your search or filters. Try something else.</p>
          <button type="button" className="btn btn-secondary" onClick={handleClear}>
            Clear search and filters
          </button>
        </div>
      )}

      {notes.length > 0 && !error && (
        <>
          <p className="notes-count">
            {total} {total === 1 ? 'note' : 'notes'}
          </p>
          <div className={loading ? 'notes-grid is-loading' : 'notes-grid'}>
            {notes.map((note, index) => (
              <NoteCard
                key={note._id}
                note={note}
                colorIndex={index}
                onOpen={(id) => navigate(`/notes/${id}`)}
              />
            ))}
          </div>
          <Pagination
            page={pagination?.page ?? page}
            totalPages={pagination?.totalPages ?? 1}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </div>
  );
}
