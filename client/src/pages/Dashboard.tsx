import { useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { fetchNotes } from '../api/notesApi';
import { getErrorMessage } from '../utils/getErrorMessage';
import Loader from '../components/Loader';
import NoteCard from '../components/NoteCard';
import type { Note } from '../types/note';

export default function Dashboard(): ReactElement {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    let ignore = false;

    const loadNotes = async (): Promise<void> => {
      try {
        const data = await fetchNotes();
        if (!ignore) setNotes(data);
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
  }, []);

  const handleLogout = (): void => {
    logout();
    navigate('/login');
  };

  const initial = (user?.name ?? '?').charAt(0).toUpperCase();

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

      {loading && <Loader label="Loading your notes..." />}

      {!loading && error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && notes.length === 0 && (
        <div className="empty-state">
          <div className="empty-planet" aria-hidden="true" />
          <h2>No notes yet</h2>
          <p>Capture your first idea. It only takes a few seconds.</p>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/notes/new')}>
            Create your first note
          </button>
        </div>
      )}

      {!loading && !error && notes.length > 0 && (
        <>
          <p className="notes-count">
            {notes.length} {notes.length === 1 ? 'note' : 'notes'}
          </p>
          <div className="notes-grid">
            {notes.map((note, index) => (
              <NoteCard
                key={note._id}
                note={note}
                colorIndex={index}
                onOpen={(id) => navigate(`/notes/${id}`)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
