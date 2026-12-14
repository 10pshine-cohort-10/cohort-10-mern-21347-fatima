import { useEffect, useState } from 'react';
import type { FormEvent, ReactElement } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import RichTextEditor from '../components/RichTextEditor';
import { createNote, fetchNote, updateNote } from '../api/notesApi';
import { getErrorMessage } from '../utils/getErrorMessage';

const MAX_TITLE_LENGTH = 150;

export default function NoteEditor(): ReactElement {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [title, setTitle] = useState<string>('');
  const [content, setContent] = useState<string>('');
  const [initialContent, setInitialContent] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(id !== undefined);
  const [loadError, setLoadError] = useState<string>('');
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  // when editing, load the existing note first
  useEffect(() => {
    if (!id) return;

    let ignore = false;

    const loadNote = async (): Promise<void> => {
      try {
        const note = await fetchNote(id);
        if (ignore) return;
        setTitle(note.title);
        setContent(note.content);
        setInitialContent(note.content);
      } catch (err) {
        if (!ignore) setLoadError(getErrorMessage(err));
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    void loadNote();

    return () => {
      ignore = true;
    };
  }, [id]);

  const handleSave = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setError('');

    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError('Please enter a title');
      return;
    }

    setSaving(true);

    try {
      if (id) {
        await updateNote(id, { title: cleanTitle, content });
      } else {
        await createNote({ title: cleanTitle, content });
      }
      navigate('/dashboard');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="page-message">Loading note...</p>;
  }

  if (loadError) {
    return (
      <div className="page-message">
        <p className="form-error">{loadError}</p>
        <button type="button" onClick={() => navigate('/dashboard')}>
          Back to dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="editor-page">
      <h2>{id ? 'Edit note' : 'New note'}</h2>

      <form onSubmit={handleSave}>
        {error && <p className="form-error">{error}</p>}

        <label htmlFor="title">Title</label>
        <input
          id="title"
          type="text"
          className="title-input"
          value={title}
          maxLength={MAX_TITLE_LENGTH}
          onChange={(e) => setTitle(e.target.value)}
        />

        <label>Content</label>
        <RichTextEditor initialContent={initialContent} onChange={setContent} />

        <div className="editor-actions">
          <button type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </button>
          <button
            type="button"
            className="secondary-btn"
            disabled={saving}
            onClick={() => navigate('/dashboard')}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
