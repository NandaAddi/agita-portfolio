"use client";

import { useEditor, EditorContent, BubbleMenu } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Markdown } from "tiptap-markdown";
import Placeholder from "@tiptap/extension-placeholder";
import Link from "@tiptap/extension-link";
import { 
  BiBold, BiItalic, BiStrikethrough, BiCodeBlock, 
  BiListUl, BiListOl, BiLink, BiHeading, BiUndo, BiRedo,
  BiSolidQuoteRight, BiText
} from "react-icons/bi";
import React, { useCallback } from "react";

interface RichTextEditorProps {
  content: string;
  onChange: (markdown: string) => void;
  placeholder?: string;
}

const MenuButton = ({ 
  onClick, 
  isActive = false, 
  disabled = false, 
  children,
  title
}: { 
  onClick: () => void; 
  isActive?: boolean; 
  disabled?: boolean; 
  children: React.ReactNode;
  title: string;
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    title={title}
    className={`p-2 rounded-lg transition-all ${
      isActive 
        ? "bg-primary text-neutral-900 shadow-sm" 
        : "text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-900 dark:hover:text-neutral-100"
    } disabled:opacity-30`}
  >
    {children}
  </button>
);

const RichTextEditor = ({ content, onChange, placeholder = "Start writing your story..." }: RichTextEditorProps) => {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        codeBlock: false,
      }),
      Markdown.configure({
        html: false,
        tightLists: true,
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "text-primary underline underline-offset-4 cursor-pointer",
        },
      }),
      Placeholder.configure({
        placeholder,
      }),
    ],
    content: content,
    onUpdate: ({ editor }) => {
      onChange(editor.storage.markdown.getMarkdown());
    },
    editorProps: {
      attributes: {
        class: "prose dark:prose-invert prose-sm sm:prose-base max-w-none focus:outline-none min-h-[300px] py-6 px-6 cursor-text",
      },
    },
    immediatelyRender: false,
  });

  const setLink = useCallback(() => {
    if (!editor) return;
    const previousUrl = editor.getAttributes("link").href;
    const url = window.prompt("URL", previousUrl);

    if (url === null) return;
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  }, [editor]);

  if (!editor) return null;

  return (
    <div className="w-full border border-neutral-200 dark:border-neutral-800 rounded-2xl overflow-hidden bg-white dark:bg-neutral-950 focus-within:border-primary/50 transition-all shadow-inner">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 p-2 border-b border-neutral-100 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/50 backdrop-blur-md">
        <MenuButton 
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          isActive={editor.isActive("heading", { level: 2 })}
          title="Heading 2"
        >
          <BiHeading size={18} />
        </MenuButton>
        <MenuButton 
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          isActive={editor.isActive("heading", { level: 3 })}
          title="Heading 3"
        >
           <div className="flex items-center -ml-1"><BiHeading size={18} /><span className="text-[8px] font-black -ml-1 mt-2">3</span></div>
        </MenuButton>
        
        <div className="w-px h-6 bg-neutral-200 dark:bg-neutral-800 mx-1" />

        <MenuButton 
          onClick={() => editor.chain().focus().toggleBold().run()}
          isActive={editor.isActive("bold")}
          title="Bold"
        >
          <BiBold size={18} />
        </MenuButton>
        <MenuButton 
          onClick={() => editor.chain().focus().toggleItalic().run()}
          isActive={editor.isActive("italic")}
          title="Italic"
        >
          <BiItalic size={18} />
        </MenuButton>
        <MenuButton 
          onClick={() => editor.chain().focus().toggleStrike().run()}
          isActive={editor.isActive("strike")}
          title="Strikethrough"
        >
          <BiStrikethrough size={18} />
        </MenuButton>

        <div className="w-px h-6 bg-neutral-200 dark:bg-neutral-800 mx-1" />

        <MenuButton 
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          isActive={editor.isActive("bulletList")}
          title="Bullet List"
        >
          <BiListUl size={18} />
        </MenuButton>
        <MenuButton 
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          isActive={editor.isActive("orderedList")}
          title="Ordered List"
        >
          <BiListOl size={18} />
        </MenuButton>

        <div className="w-px h-6 bg-neutral-200 dark:bg-neutral-800 mx-1" />

        <MenuButton 
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          isActive={editor.isActive("blockquote")}
          title="Blockquote"
        >
          <BiSolidQuoteRight size={18} />
        </MenuButton>
        <MenuButton 
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          isActive={editor.isActive("codeBlock")}
          title="Code Block"
        >
          <BiCodeBlock size={18} />
        </MenuButton>
        <MenuButton onClick={setLink} isActive={editor.isActive("link")} title="Hyperlink">
          <BiLink size={18} />
        </MenuButton>

        <div className="flex-grow md:flex-none" />

        <div className="flex items-center gap-1 md:ml-auto">
          <MenuButton 
            onClick={() => editor.chain().focus().undo().run()}
            disabled={!editor.can().undo()}
            title="Undo"
          >
            <BiUndo size={18} />
          </MenuButton>
          <MenuButton 
            onClick={() => editor.chain().focus().redo().run()}
            disabled={!editor.can().redo()}
            title="Redo"
          >
            <BiRedo size={18} />
          </MenuButton>
        </div>
      </div>

      {/* Editor Content Area */}
      <EditorContent 
        editor={editor} 
        className="min-h-[300px]"
      />
      
      {/* Floating Menu / Bubble Menu */}
      {editor && (
        <BubbleMenu editor={editor} tippyOptions={{ duration: 100 }} className="flex bg-neutral-900 text-white rounded-lg shadow-2xl p-1 border border-white/10">
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBold().run()}
            className={`p-1.5 hover:bg-white/10 rounded ${editor.isActive("bold") ? "text-primary bg-primary/20" : ""}`}
          >
            <BiBold size={16} />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleItalic().run()}
            className={`p-1.5 hover:bg-white/10 rounded ${editor.isActive("italic") ? "text-primary bg-primary/20" : ""}`}
          >
            <BiItalic size={16} />
          </button>
          <button
            type="button"
            onClick={setLink}
            className={`p-1.5 hover:bg-white/10 rounded ${editor.isActive("link") ? "text-primary bg-primary/20" : ""}`}
          >
            <BiLink size={16} />
          </button>
        </BubbleMenu>
      )}

      {/* Status Bar */}
      <div className="px-5 py-2.5 bg-neutral-50 dark:bg-neutral-900/30 border-t border-neutral-100 dark:border-neutral-800 flex justify-between items-center text-neutral-400">
         <span className="text-[10px] font-black uppercase tracking-widest italic flex items-center gap-2">
            <BiText className="text-primary animate-pulse" />
            {editor.storage.markdown.getMarkdown().split(/\s+/).filter(Boolean).length} Words indexed
         </span>
         <span className="text-[10px] font-black uppercase tracking-widest">
            SWR Realtime Sync Active
         </span>
      </div>
    </div>
  );
};

export default RichTextEditor;
