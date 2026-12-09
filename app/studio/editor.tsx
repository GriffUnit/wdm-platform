"use client";

import Image from "@tiptap/extension-image";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Heading2,
  ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  LoaderCircle,
  Minus,
  Quote,
  Redo2,
  Save,
  Undo2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Toaster, toast } from "sonner";
import { getYouTubeEmbedUrl } from "@/lib/utils";
import type {
  Author,
  ContentStatus,
  ContentType,
  Series,
  Teaching,
} from "@/lib/types";
import { slugify } from "@/lib/utils";

type Values = {
  title: string;
  slug: string;
  subtitle: string;
  excerpt: string;
  contentType: ContentType;
  featuredImage: string;
  imageAlt: string;
  videoUrl: string;
  audioUrl: string;
  transcript: string;
  authorId: string;
  seriesId: string;
  seriesOrder: number;
  topicIds: string[];
  scriptureText: string;
  status: ContentStatus;
  publishedAt: string;
  featured: boolean;
  commentsEnabled: boolean;
  seoTitle: string;
  seoDescription: string;
};
function initial(teaching: Teaching | undefined, authors: Author[]): Values {
  return {
    title: teaching?.title ?? "",
    slug: teaching?.slug ?? "",
    subtitle: teaching?.subtitle ?? "",
    excerpt: teaching?.excerpt ?? "",
    contentType: teaching?.contentType ?? "article",
    featuredImage: teaching?.featuredImage ?? "",
    imageAlt: teaching?.imageAlt ?? "",
    videoUrl: teaching?.videoUrl ?? "",
    audioUrl: teaching?.audioUrl ?? "",
    transcript: teaching?.transcript ?? "",
    authorId: teaching?.author.id ?? authors[0]?.id ?? "",
    seriesId: teaching?.series?.id ?? "",
    seriesOrder: teaching?.seriesOrder ?? 1,
    topicIds: teaching?.topics.map((topic) => topic.id) ?? [],
    scriptureText: teaching?.scriptureReferences.join("\n") ?? "",
    status: teaching?.status ?? "draft",
    publishedAt: teaching?.publishedAt ? teaching.publishedAt.slice(0, 16) : "",
    featured: teaching?.featured ?? false,
    commentsEnabled: teaching?.commentsEnabled ?? true,
    seoTitle: teaching?.seoTitle ?? "",
    seoDescription: teaching?.seoDescription ?? "",
  };
}
export default function Editor({
  teaching,
  authors,
  series,
}: {
  teaching?: Teaching;
  authors: Author[];
  series: Series[];
}) {
  const [busy, setBusy] = useState<ContentStatus | null>(null);
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<Values>({ defaultValues: initial(teaching, authors) });
  const contentType = watch("contentType");
  const video = watch("videoUrl");
  const part = watch("seriesId");
  const title = watch("title");
  const editor = useEditor({
    extensions: [StarterKit, Image],
    content: teaching?.body ?? "<p></p>",
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "tiptap-editor prose-wdm min-h-[420px] px-5 py-5 focus:outline-none",
      },
    },
  });

  const [manual, setManual] = useState(!!teaching);
  const [uploading, setUploading] = useState(false);
  useEffect(() => {
    if (!manual) setValue("slug", slugify(title));
  }, [title, manual, setValue]);
  async function upload(file: File, cover: boolean) {
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const response = await fetch("/api/admin/media", {
        method: "POST",
        body: form,
      });
      const data = await response.json();
      if (!response.ok) throw Error(data.error);
      if (cover)
        setValue("featuredImage", data.item.url, { shouldDirty: true });
      else editor?.chain().focus().setImage({ src: data.item.url }).run();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }
  async function save(values: Values, status: ContentStatus) {
    if (!editor || uploading)
      return toast.error("Wait for the editor and uploads.");
    if (
      values.seriesId &&
      (!Number.isInteger(values.seriesOrder) || values.seriesOrder < 1)
    )
      return toast.error("Enter a part number.");
    if (values.videoUrl && !youtube(values.videoUrl))
      return toast.error("Enter a valid YouTube link.");
    if (
      status === "published" &&
      editor.isEmpty &&
      !values.videoUrl &&
      !values.audioUrl
    )
      return toast.error("Add text or a video before publishing.");
    setBusy(status);
    try {
      const payload = {
        ...values,
        status,
        seriesOrder: values.seriesId ? values.seriesOrder : undefined,
        publishedAt:
          status === "scheduled" && values.publishedAt
            ? new Date(values.publishedAt).toISOString()
            : status === "published" && teaching?.status === "published"
              ? teaching.publishedAt
              : undefined,
        body: editor?.getHTML() ?? "",
        scriptureReferences: values.scriptureText
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean),
        topicIds: values.topicIds,
      };
      delete (payload as Partial<typeof payload>).scriptureText;
      const response = await fetch(
        teaching
          ? `/api/admin/teachings/${teaching.id}`
          : "/api/admin/teachings",
        {
          method: teaching ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const result = (await response.json()) as {
        error?: string;
        slug?: string;
        id?: string;
      };
      setBusy(null);
      if (!response.ok)
        return toast.error(result.error ?? "Teaching could not be saved.");
      toast.success(
        status === "published"
          ? "Teaching published."
          : status === "scheduled"
            ? "Teaching scheduled."
            : "Draft saved.",
      );
      if (!teaching && result.id)
        window.location.replace("/studio?edit=" + result.id);
      else window.location.reload();
    } catch {
      toast.error("Save failed. Check your connection and retry.");
    } finally {
      setBusy(null);
    }
  }
  function promptLink() {
    const url = window.prompt("Link URL");
    if (url)
      editor?.chain().focus().setLink({ href: url, target: "_blank" }).run();
  }
  function promptImage() {
    const url = window.prompt("Image URL");
    if (url) editor?.chain().focus().setImage({ src: url, alt: "" }).run();
  }
  const submit = (status: ContentStatus) =>
    handleSubmit(
      (values) => save(values, status),
      () =>
        toast.error(
          "Check the title, URL slug and excerpt (20–500 characters).",
        ),
    );
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_330px]">
      <div className="grid gap-6">
        <Toaster />
        <section className="rounded-[1.2rem] border border-line bg-card p-5 sm:p-6">
          <div className="grid gap-5">
            <label>
              <span className="form-label">Article title</span>
              <input
                className="form-control font-display text-2xl"
                {...register("title", { required: true, minLength: 3 })}
              />
              {errors.title && (
                <span className="form-error">Add a clear title.</span>
              )}
            </label>
            <div className="grid gap-5 sm:grid-cols-2">
              <label>
                <span className="form-label">Slug</span>
                <input
                  className="form-control"
                  {...register("slug", {
                    onChange: () => setManual(true),
                    required: true,
                    pattern: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
                  })}
                />
              </label>
              <label>
                <span className="form-label">Content type</span>
                <select className="form-control" {...register("contentType")}>
                  <option value="article">Article</option>
                  <option value="video">Video</option>
                  <option value="audio">Audio / podcast</option>
                  <option value="mixed">Mixed media</option>
                </select>
              </label>
            </div>
            <label>
              <span className="form-label">Subtitle</span>
              <input className="form-control" {...register("subtitle")} />
            </label>
            <label>
              <span className="form-label">Excerpt (20–500 characters)</span>
              <textarea
                className="form-control"
                rows={3}
                {...register("excerpt", {
                  required: true,
                  minLength: 20,
                  maxLength: 500,
                })}
              />
            </label>
          </div>
        </section>
        <section className="overflow-hidden rounded-[1.2rem] border border-line bg-card">
          <div className="flex flex-wrap gap-1 border-b border-line p-2">
            {editor && (
              <>
                <Tool
                  label="Bold"
                  onClick={() => editor.chain().focus().toggleBold().run()}
                  active={editor.isActive("bold")}
                >
                  <Bold />
                </Tool>
                <Tool
                  label="Italic"
                  onClick={() => editor.chain().focus().toggleItalic().run()}
                  active={editor.isActive("italic")}
                >
                  <Italic />
                </Tool>
                <Tool
                  label="Heading"
                  onClick={() =>
                    editor.chain().focus().toggleHeading({ level: 2 }).run()
                  }
                  active={editor.isActive("heading", { level: 2 })}
                >
                  <Heading2 />
                </Tool>
                <Tool
                  label="Quote"
                  onClick={() =>
                    editor.chain().focus().toggleBlockquote().run()
                  }
                  active={editor.isActive("blockquote")}
                >
                  <Quote />
                </Tool>
                <Tool
                  label="Bulleted list"
                  onClick={() =>
                    editor.chain().focus().toggleBulletList().run()
                  }
                  active={editor.isActive("bulletList")}
                >
                  <List />
                </Tool>
                <Tool
                  label="Numbered list"
                  onClick={() =>
                    editor.chain().focus().toggleOrderedList().run()
                  }
                  active={editor.isActive("orderedList")}
                >
                  <ListOrdered />
                </Tool>
                <Tool label="Link" onClick={promptLink}>
                  <Link2 />
                </Tool>
                <Tool label="Image" onClick={promptImage}>
                  <ImageIcon />
                </Tool>
                <Tool
                  label="Divider"
                  onClick={() =>
                    editor.chain().focus().setHorizontalRule().run()
                  }
                >
                  <Minus />
                </Tool>
                <Tool
                  label="Undo"
                  onClick={() => editor.chain().focus().undo().run()}
                >
                  <Undo2 />
                </Tool>
                <Tool
                  label="Redo"
                  onClick={() => editor.chain().focus().redo().run()}
                >
                  <Redo2 />
                </Tool>
              </>
            )}
          </div>
          <label className="block p-4">
            Insert image or import a text article
            <input
              type="file"
              accept=".txt,image/jpeg,image/webp,image/png,image/avif"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                if (f.name.toLowerCase().endsWith(".txt")) {
                  if (f.size > 240000)
                    return toast.error("Choose a smaller text file.");
                  editor?.commands.insertContent(
                    (await f.text())
                      .split(/\r?\n/)
                      .map((text) => ({
                        type: "paragraph",
                        content: text ? [{ type: "text", text }] : [],
                      })),
                  );
                } else await upload(f, false);
              }}
            />
          </label>
          <EditorContent editor={editor} />
        </section>
        {contentType !== "audio" && (
          <section className="rounded-[1.2rem] border border-line bg-card p-5">
            <h2 className="font-display text-2xl font-semibold">Video</h2>
            <label className="mt-4 block">
              <span className="form-label">YouTube link</span>
              <input
                className="form-control"
                type="url"
                {...register("videoUrl")}
              />
            </label>
            {youtube(video) && (
              <iframe
                className="aspect-video w-full"
                title="Video preview"
                src={getYouTubeEmbedUrl(video) ?? undefined}
                allowFullScreen
              />
            )}
          </section>
        )}
        {(contentType === "audio" || contentType === "mixed") && (
          <section className="rounded-[1.2rem] border border-line bg-card p-5">
            <h2 className="font-display text-2xl font-semibold">Audio</h2>
            <label className="mt-4 block">
              <span className="form-label">Uploaded audio URL</span>
              <input
                className="form-control"
                type="url"
                {...register("audioUrl")}
              />
            </label>
          </section>
        )}
        <section className="rounded-[1.2rem] border border-line bg-card p-5">
          <h2 className="font-display text-2xl font-semibold">Transcript</h2>
          <textarea
            className="form-control mt-4"
            rows={10}
            {...register("transcript")}
          />
        </section>
      </div>
      <aside className="grid content-start gap-5">
        <section className="rounded-[1.2rem] border border-line bg-card p-5">
          <h2 className="font-display text-2xl font-semibold">Publish</h2>
          <label className="mt-4 block">
            <span className="form-label">Publication time</span>
            <input
              className="form-control"
              type="datetime-local"
              {...register("publishedAt")}
            />
          </label>
          <div className="mt-5 grid gap-2">
            <button
              type="button"
              className="btn-primary"
              onClick={submit("published")}
              disabled={!!busy || uploading}
            >
              {busy === "published" ? (
                <LoaderCircle className="animate-spin" size={16} />
              ) : (
                <Save size={16} />
              )}
              Publish
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={submit("draft")}
              disabled={!!busy || uploading}
            >
              Save draft
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={submit("scheduled")}
              disabled={!!busy || uploading}
            >
              Schedule
            </button>
          </div>
          <label className="mt-5 flex items-center gap-2 text-xs font-bold">
            <input
              type="checkbox"
              className="accent-[var(--olive)]"
              {...register("featured")}
            />
            Feature this teaching
          </label>
          <label className="mt-3 flex items-center gap-2 text-xs font-bold">
            <input
              type="checkbox"
              className="accent-[var(--olive)]"
              {...register("commentsEnabled")}
            />
            Enable comments
          </label>
        </section>
        <section className="rounded-[1.2rem] border border-line bg-card p-5">
          <h2 className="font-display text-2xl font-semibold">Attribution</h2>
          <label className="mt-4 block">
            <span className="form-label">Author / speaker</span>
            <select className="form-control" {...register("authorId")}>
              {authors.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <label className="mt-4 block">
            <span className="form-label">Article placement</span>
            <select className="form-control" {...register("seriesId")}>
              <option value="">Standalone article</option>
              {series.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
            </select>
          </label>
          {part && (
            <label className="mt-4 block">
              <span className="form-label">Part number</span>
              <input
                className="form-control"
                type="number"
                min={1}
                {...register("seriesOrder", { valueAsNumber: true })}
              />
            </label>
          )}
        </section>
        <section className="rounded-[1.2rem] border border-line bg-card p-5">
          <h2 className="font-display text-2xl font-semibold">Scripture</h2>
          <label className="mt-5 block">
            <span className="form-label">
              Scripture references (one per line)
            </span>
            <textarea
              className="form-control"
              rows={5}
              placeholder="Matthew 28:18–20"
              {...register("scriptureText")}
            />
          </label>
        </section>
        <section className="rounded-[1.2rem] border border-line bg-card p-5">
          <h2 className="font-display text-2xl font-semibold">Images & SEO</h2>
          <label>
            Upload cover
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void upload(f, true);
              }}
            />
          </label>
          <label className="mt-4 block">
            <span className="form-label">Featured image URL</span>
            <input
              className="form-control"
              type="url"
              {...register("featuredImage")}
            />
          </label>
          <label className="mt-4 block">
            <span className="form-label">Image alt text</span>
            <input className="form-control" {...register("imageAlt")} />
          </label>
          <label className="mt-4 block">
            <span className="form-label">SEO title</span>
            <input
              className="form-control"
              maxLength={70}
              {...register("seoTitle")}
            />
          </label>
          <label className="mt-4 block">
            <span className="form-label">SEO description</span>
            <textarea
              className="form-control"
              rows={3}
              maxLength={180}
              {...register("seoDescription")}
            />
          </label>
        </section>
      </aside>
    </div>
  );
}
function Tool({
  label,
  onClick,
  active,
  children,
}: {
  label: string;
  onClick: () => void;
  active?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`grid size-9 place-items-center rounded-lg ${active ? "bg-olive text-ivory" : "hover:bg-soft"}`}
    >
      {children && <span className="[&>svg]:size-4">{children}</span>}
    </button>
  );
}

function youtube(value: string) {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      /^(?:(?:www\.|m\.)?youtube\.com|youtu\.be|(?:www\.)?youtube-nocookie\.com)$/.test(
        url.hostname,
      ) &&
      /\/embed\/[a-zA-Z0-9_-]{11}$/.test(getYouTubeEmbedUrl(value) || "")
    );
  } catch {
    return false;
  }
}
