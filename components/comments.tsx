"use client";

import Link from "next/link";
import { MessageCircle, Pin, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { PublicComment } from "@/lib/types";
import { formatRelativeDate } from "@/lib/utils";

function CommentItem({ comment, teachingId, depth = 0 }: { comment: PublicComment; teachingId: string; depth?: number }) {
  const [replying, setReplying] = useState(false);
  return (
    <article className={depth ? "ml-8 border-l border-line pl-5 sm:ml-12" : ""}>
      <div className="flex gap-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-soft text-xs font-bold">{comment.authorInitials}</span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2"><b className="text-sm">{comment.authorName}</b>{comment.official && <span className="rounded-full bg-olive px-2 py-0.5 text-[10px] font-bold text-ivory">WDM response</span>}{comment.pinned && <span className="inline-flex items-center gap-1 text-[10px] font-bold text-gold"><Pin size={10}/>Pinned</span>}<time className="text-xs text-muted" dateTime={comment.createdAt}>{formatRelativeDate(comment.createdAt)}</time></div>
          <p className="mt-2 text-sm leading-7 text-muted">{comment.body}</p>
          {depth < 2 && <button type="button" className="mt-2 text-xs font-bold" onClick={() => setReplying(!replying)}>Reply</button>}
          {replying && <CommentComposer teachingId={teachingId} parentId={comment.id} compact onComplete={() => setReplying(false)}/>} 
        </div>
      </div>
      {comment.replies?.length ? <div className="mt-5 grid gap-5">{comment.replies.map((reply) => <CommentItem key={reply.id} comment={reply} teachingId={teachingId} depth={depth + 1}/>)}</div> : null}
    </article>
  );
}

function CommentComposer({ teachingId, parentId, compact = false, onComplete }: { teachingId: string; parentId?: string; compact?: boolean; onComplete?: () => void }) {
  const [loading, setLoading] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/comments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ teachingId, parentId, body: form.get("body"), website: form.get("website") }) });
    const result = (await response.json()) as { error?: string; message?: string };
    setLoading(false);
    if (!response.ok) return toast.error(result.error ?? "Your comment could not be sent.");
    event.currentTarget.reset();
    toast.success(result.message ?? "Your comment is awaiting moderation.");
    onComplete?.();
  }
  return <form onSubmit={submit} className={compact ? "mt-4" : "rounded-[1.25rem] border border-line bg-card p-5 sm:p-6"}><label className="mb-2 block text-sm font-bold" htmlFor={`comment-${parentId ?? teachingId}`}>{compact ? "Write a reply" : "Join the conversation"}</label><textarea id={`comment-${parentId ?? teachingId}`} name="body" required minLength={3} maxLength={2000} rows={compact ? 3 : 4} className="form-control" placeholder="Share a thoughtful response…"/><input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="honeypot"/><div className="mt-3 flex items-center justify-between gap-3"><p className="text-xs text-muted">Be gracious, relevant, and constructive.</p><button type="submit" className="btn-primary min-h-10 px-4 py-2 text-xs" disabled={loading}><Send size={14}/>{loading ? "Sending…" : "Submit"}</button></div></form>;
}

export function Comments({ teachingId, initialComments, enabled }: { teachingId: string; initialComments: PublicComment[]; enabled: boolean }) {
  if (!enabled) return <section className="section-block"><div className="rounded-[1.25rem] border border-line bg-card p-8 text-center"><MessageCircle className="mx-auto text-gold"/><h2 className="mt-3 font-display text-3xl font-semibold">Conversation closed</h2><p className="mt-2 text-sm text-muted">Comments are disabled for this teaching.</p></div></section>;
  return (
    <section className="section-block" id="conversation">
      <div className="mb-7 flex items-end justify-between"><div><p className="eyebrow mb-2">Conversation</p><h2 className="font-display text-4xl font-semibold">Reflect together</h2></div><span className="text-sm text-muted">{initialComments.length} comments</span></div>
      <div className="mb-8"><CommentComposer teachingId={teachingId}/><p className="mt-3 text-xs text-muted">You need a <Link href="/login" className="font-bold underline">member account</Link> to comment. New comments are reviewed before appearing.</p></div>
      {initialComments.length ? <div className="grid gap-8">{initialComments.map((comment) => <CommentItem key={comment.id} comment={comment} teachingId={teachingId}/>)}</div> : <div className="rounded-[1.25rem] border border-dashed border-line p-10 text-center"><MessageCircle className="mx-auto text-gold"/><p className="mt-3 font-display text-2xl font-semibold">Begin the conversation</p><p className="mt-1 text-sm text-muted">Be the first to share a thoughtful response.</p></div>}
    </section>
  );
}
