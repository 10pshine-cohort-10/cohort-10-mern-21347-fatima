import type { ReactElement } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';

interface RichTextEditorProps {
  initialContent: string;
  onChange: (html: string) => void;
}

export default function RichTextEditor({
  initialContent,
  onChange,
}: RichTextEditorProps): ReactElement | null {
  const editor = useEditor({
    extensions: [StarterKit],
    content: initialContent,
    shouldRerenderOnTransaction: true,
    onUpdate: ({ editor: current }) => {
      onChange(current.isEmpty ? '' : current.getHTML());
    },
  });

  if (!editor) {
    return null;
  }

  const buttons = [
    {
      label: 'Bold',
      run: () => editor.chain().focus().toggleBold().run(),
      active: editor.isActive('bold'),
    },
    {
      label: 'Italic',
      run: () => editor.chain().focus().toggleItalic().run(),
      active: editor.isActive('italic'),
    },
    {
      label: 'Heading',
      run: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
      active: editor.isActive('heading', { level: 2 }),
    },
    {
      label: 'Bullet list',
      run: () => editor.chain().focus().toggleBulletList().run(),
      active: editor.isActive('bulletList'),
    },
    {
      label: 'Numbered list',
      run: () => editor.chain().focus().toggleOrderedList().run(),
      active: editor.isActive('orderedList'),
    },
  ];

  return (
    <div className="editor-box">
      <div className="editor-toolbar">
        {buttons.map((button) => (
          <button
            key={button.label}
            type="button"
            className={button.active ? 'tool-btn active' : 'tool-btn'}
            onClick={button.run}
          >
            {button.label}
          </button>
        ))}
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
