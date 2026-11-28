"use client";

import { useEditor, EditorContent, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import TextAlign from "@tiptap/extension-text-align";
import { useRef, useState } from "react";
import {
  AlignCenter, AlignLeft, AlignRight, Bold, Code2, Heading2, Heading3, Heading4, ImagePlus, Italic, Link2,
  List, ListOrdered, Loader2, Minus, Quote, Redo2, Strikethrough, Underline, Undo2, FileCode, Pilcrow,
} from "lucide-react";
import { uploadFile } from "./upload";
import { cn } from "@/lib/utils";

function ToolBtn({ active, onClick, title, children, disabled }: {
  active?: boolean; onClick: () => void; title: string; children: React.ReactNode; disabled?: boolean;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={cn(
        "h-8 w-8 grid place-items-center rounded-md text-slate-600 hover:bg-slate-100 disabled:opacity-40",
        active && "bg-teal-50 text-teal-800",
      )}
    >
      {children}
    </button>
  );
}

function Toolbar({ editor, onImage, uploading, source, toggleSource }: {
  editor: Editor; onImage: () => void; uploading: boolean; source: boolean; toggleSource: () => void;
}) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"), italic: e.isActive("italic"), underline: e.isActive("underline"), strike: e.isActive("strike"),
      h2: e.isActive("heading", { level: 2 }), h3: e.isActive("heading", { level: 3 }), h4: e.isActive("heading", { level: 4 }),
      p: e.isActive("paragraph"), ul: e.isActive("bulletList"), ol: e.isActive("orderedList"), quote: e.isActive("blockquote"),
      code: e.isActive("codeBlock"), link: e.isActive("link"),
      left: e.isActive({ textAlign: "left" }), center: e.isActive({ textAlign: "center" }), right: e.isActive({ textAlign: "right" }),
      canUndo: e.can().undo(), canRedo: e.can().redo(),
    }),
  });
  const c = () => editor.chain().focus();
  const sep = <span className="mx-1 h-5 w-px bg-slate-200" />;
  const d = source;
  return (
    <div className="sticky top-0 z-10 flex flex-wrap items-center gap-0.5 border-b border-slate-200 bg-white/95 backdrop-blur px-2 py-1.5 rounded-t-xl">
      <ToolBtn title="Paragraph" active={s.p} disabled={d} onClick={() => c().setParagraph().run()}><Pilcrow className="h-4 w-4" /></ToolBtn>
      <ToolBtn title="Heading 2" active={s.h2} disabled={d} onClick={() => c().toggleHeading({ level: 2 }).run()}><Heading2 className="h-4 w-4" /></ToolBtn>
      <ToolBtn title="Heading 3" active={s.h3} disabled={d} onClick={() => c().toggleHeading({ level: 3 }).run()}><Heading3 className="h-4 w-4" /></ToolBtn>
      <ToolBtn title="Heading 4" active={s.h4} disabled={d} onClick={() => c().toggleHeading({ level: 4 }).run()}><Heading4 className="h-4 w-4" /></ToolBtn>
      {sep}
      <ToolBtn title="Bold" active={s.bold} disabled={d} onClick={() => c().toggleBold().run()}><Bold className="h-4 w-4" /></ToolBtn>
      <ToolBtn title="Italic" active={s.italic} disabled={d} onClick={() => c().toggleItalic().run()}><Italic className="h-4 w-4" /></ToolBtn>
      <ToolBtn title="Underline" active={s.underline} disabled={d} onClick={() => c().toggleUnderline().run()}><Underline className="h-4 w-4" /></ToolBtn>
      <ToolBtn title="Strikethrough" active={s.strike} disabled={d} onClick={() => c().toggleStrike().run()}><Strikethrough className="h-4 w-4" /></ToolBtn>
      <ToolBtn
        title="Link"
        active={s.link}
        disabled={d}
        onClick={() => {
          const prev = editor.getAttributes("link").href as string | undefined;
          const url = window.prompt("Link URL (leave empty to remove)", prev ?? "https://");
          if (url === null) return;
          if (url === "") c().extendMarkRange("link").unsetLink().run();
          else c().extendMarkRange("link").setLink({ href: url }).run();
        }}
      >
        <Link2 className="h-4 w-4" />
      </ToolBtn>
      {sep}
      <ToolBtn title="Bullet list" active={s.ul} disabled={d} onClick={() => c().toggleBulletList().run()}><List className="h-4 w-4" /></ToolBtn>
      <ToolBtn title="Numbered list" active={s.ol} disabled={d} onClick={() => c().toggleOrderedList().run()}><ListOrdered className="h-4 w-4" /></ToolBtn>
      <ToolBtn title="Quote" active={s.quote} disabled={d} onClick={() => c().toggleBlockquote().run()}><Quote className="h-4 w-4" /></ToolBtn>
      <ToolBtn title="Code block" active={s.code} disabled={d} onClick={() => c().toggleCodeBlock().run()}><Code2 className="h-4 w-4" /></ToolBtn>
      <ToolBtn title="Divider" disabled={d} onClick={() => c().setHorizontalRule().run()}><Minus className="h-4 w-4" /></ToolBtn>
      {sep}
      <ToolBtn title="Align left" active={s.left} disabled={d} onClick={() => c().setTextAlign("left").run()}><AlignLeft className="h-4 w-4" /></ToolBtn>
      <ToolBtn title="Align center" active={s.center} disabled={d} onClick={() => c().setTextAlign("center").run()}><AlignCenter className="h-4 w-4" /></ToolBtn>
      <ToolBtn title="Align right" active={s.right} disabled={d} onClick={() => c().setTextAlign("right").run()}><AlignRight className="h-4 w-4" /></ToolBtn>
      {sep}
      <ToolBtn title="Insert image" disabled={d || uploading} onClick={onImage}>
        {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
      </ToolBtn>
      {sep}
      <ToolBtn title="Undo" disabled={d || !s.canUndo} onClick={() => c().undo().run()}><Undo2 className="h-4 w-4" /></ToolBtn>
      <ToolBtn title="Redo" disabled={d || !s.canRedo} onClick={() => c().redo().run()}><Redo2 className="h-4 w-4" /></ToolBtn>
      <span className="ml-auto" />
      <button
        type="button"
        onClick={toggleSource}
        className={cn("inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium", source ? "bg-teal-50 text-teal-800" : "text-slate-500 hover:bg-slate-100")}
      >
        <FileCode className="h-3.5 w-3.5" /> HTML
      </button>
    </div>
  );
}

export function RichEditor({ value, onChange, placeholder = "Start writing…", minHeight = 420 }: {
  value: string; onChange: (html: string) => void; placeholder?: string; minHeight?: number;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [source, setSource] = useState(false);
  const [html, setHtml] = useState(value);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3, 4] }, link: { openOnClick: false, autolink: true } }),
      Image.configure({ HTMLAttributes: { loading: "lazy" } }),
      Placeholder.configure({ placeholder }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
    ],
    content: value,
    editorProps: {
      attributes: { class: "prose prose-slate max-w-none px-5 py-4 tiptap", style: `min-height:${minHeight}px` },
      handleDrop: (_view, event) => {
        const file = event.dataTransfer?.files?.[0];
        if (file && file.type.startsWith("image/")) {
          event.preventDefault();
          void insertImage(file);
          return true;
        }
        return false;
      },
      handlePaste: (_view, event) => {
        const file = event.clipboardData?.files?.[0];
        if (file && file.type.startsWith("image/")) {
          void insertImage(file);
          return true;
        }
        return false;
      },
    },
    onUpdate: ({ editor: e }) => {
      const out = e.getHTML();
      setHtml(out);
      onChange(out);
    },
  });

  async function insertImage(file: File) {
    setUploading(true);
    try {
      const url = await uploadFile(file);
      const alt = window.prompt("Describe the image (alt text, for accessibility)", "") ?? "";
      editor?.chain().focus().setImage({ src: url, alt }).run();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="rounded-xl border border-slate-300 bg-white focus-within:border-teal-600 focus-within:ring-2 focus-within:ring-teal-600/20">
      {editor ? (
        <Toolbar
          editor={editor}
          uploading={uploading}
          onImage={() => fileRef.current?.click()}
          source={source}
          toggleSource={() => {
            if (source) editor.commands.setContent(html, { emitUpdate: true });
            else setHtml(editor.getHTML());
            setSource(!source);
          }}
        />
      ) : (
        <div className="h-11 border-b border-slate-200" />
      )}
      {source ? (
        <textarea
          value={html}
          onChange={(e) => {
            setHtml(e.target.value);
            onChange(e.target.value);
          }}
          spellCheck={false}
          className="block w-full resize-y rounded-b-xl px-5 py-4 font-mono text-[13px] leading-relaxed text-slate-800 outline-none"
          style={{ minHeight }}
        />
      ) : (
        <EditorContent editor={editor} />
      )}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void insertImage(f);
          e.target.value = "";
        }}
      />
    </div>
  );
}
