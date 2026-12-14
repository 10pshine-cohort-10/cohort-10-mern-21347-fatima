import type { CSSProperties, MouseEvent, ReactElement } from 'react';
import type { Note } from '../types/note';
import { getPreview } from '../utils/textPreview';

const ACCENT_COUNT = 5;

interface NoteCardProps {
  note: Note;
  colorIndex: number;
  onOpen: (id: string) => void;
}

export default function NoteCard({ note, colorIndex, onOpen }: NoteCardProps): ReactElement {
  const preview = getPreview(note.content);
  const updated = new Date(note.updatedAt).toLocaleDateString();

  // the card tilts toward the mouse and a light follows the pointer
  const handleMove = (e: MouseEvent<HTMLButtonElement>): void => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    card.style.setProperty('--rx', `${((0.5 - y) * 12).toFixed(2)}deg`);
    card.style.setProperty('--ry', `${((x - 0.5) * 12).toFixed(2)}deg`);
    card.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
    card.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
  };

  const handleLeave = (e: MouseEvent<HTMLButtonElement>): void => {
    const card = e.currentTarget;
    card.style.setProperty('--rx', '0deg');
    card.style.setProperty('--ry', '0deg');
  };

  return (
    <button
      type="button"
      className={`note-card accent-${colorIndex % ACCENT_COUNT}`}
      style={{ '--i': colorIndex } as CSSProperties}
      onClick={() => onOpen(note._id)}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      <h3>{note.title}</h3>
      <p className="note-preview">{preview || 'No content'}</p>
      <span className="note-date">Updated {updated}</span>
    </button>
  );
}
