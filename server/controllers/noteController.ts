import { Request, Response } from 'express';
import { isValidObjectId } from 'mongoose';
import Note from '../models/Note';
import { buildNoteFilter, getSortOrder, parseListQuery } from '../utils/notesQuery';

const MAX_TITLE_LENGTH = 150;
const MAX_CONTENT_LENGTH = 50000;

interface NoteInput {
  title: string;
  content: string;
}

// returns the clean values, or an error message string if something is wrong
const parseNoteInput = (body: unknown): NoteInput | string => {
  const { title, content } = (body ?? {}) as Record<string, unknown>;

  if (typeof title !== 'string' || !title.trim()) {
    return 'Title is required';
  }
  if (title.trim().length > MAX_TITLE_LENGTH) {
    return `Title must be ${MAX_TITLE_LENGTH} characters or less`;
  }
  if (content !== undefined && typeof content !== 'string') {
    return 'Content must be text';
  }

  const noteContent = typeof content === 'string' ? content : '';
  if (noteContent.length > MAX_CONTENT_LENGTH) {
    return `Content must be ${MAX_CONTENT_LENGTH} characters or less`;
  }

  return { title: title.trim(), content: noteContent };
};

export const getNotes = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ message: 'Not authorized' });
      return;
    }

    const options = parseListQuery(req.query);
    if (typeof options === 'string') {
      res.status(400).json({ message: options });
      return;
    }

    const filter = buildNoteFilter(userId, options);

    const [notes, total] = await Promise.all([
      Note.find(filter)
        .sort(getSortOrder(options.sort))
        .collation({ locale: 'en' })
        .skip((options.page - 1) * options.limit)
        .limit(options.limit),
      Note.countDocuments(filter),
    ]);

    res.json({
      notes,
      pagination: {
        page: options.page,
        limit: options.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / options.limit)),
      },
    });
  } catch (error) {
    console.error('Get notes error:', error instanceof Error ? error.message : error);
    res.status(500).json({ message: 'Could not load notes' });
  }
};

export const getNoteById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      res.status(400).json({ message: 'Invalid note id' });
      return;
    }

    const note = await Note.findOne({ _id: id, user: req.user?.id });
    if (!note) {
      res.status(404).json({ message: 'Note not found' });
      return;
    }

    res.json({ note });
  } catch (error) {
    console.error('Get note error:', error instanceof Error ? error.message : error);
    res.status(500).json({ message: 'Could not load the note' });
  }
};

export const createNote = async (req: Request, res: Response): Promise<void> => {
  try {
    const input = parseNoteInput(req.body);
    if (typeof input === 'string') {
      res.status(400).json({ message: input });
      return;
    }

    const note = await Note.create({ ...input, user: req.user?.id });
    res.status(201).json({ note });
  } catch (error) {
    console.error('Create note error:', error instanceof Error ? error.message : error);
    res.status(500).json({ message: 'Could not create the note' });
  }
};

export const updateNote = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      res.status(400).json({ message: 'Invalid note id' });
      return;
    }

    const input = parseNoteInput(req.body);
    if (typeof input === 'string') {
      res.status(400).json({ message: input });
      return;
    }

    const note = await Note.findOneAndUpdate(
      { _id: id, user: req.user?.id },
      input,
      { new: true, runValidators: true }
    );
    if (!note) {
      res.status(404).json({ message: 'Note not found' });
      return;
    }

    res.json({ note });
  } catch (error) {
    console.error('Update note error:', error instanceof Error ? error.message : error);
    res.status(500).json({ message: 'Could not update the note' });
  }
};

export const deleteNote = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      res.status(400).json({ message: 'Invalid note id' });
      return;
    }

    const note = await Note.findOneAndDelete({ _id: id, user: req.user?.id });
    if (!note) {
      res.status(404).json({ message: 'Note not found' });
      return;
    }

    res.json({ message: 'Note deleted' });
  } catch (error) {
    console.error('Delete note error:', error instanceof Error ? error.message : error);
    res.status(500).json({ message: 'Could not delete the note' });
  }
};
