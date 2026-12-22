'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState, useTransition } from 'react'
import { ArrowLeft } from 'lucide-react'
import { savePost } from '@/lib/actions/news/savePost'
import type { RichText } from '@/lib/studio/rich-text'
import { RichTextField } from '../../[slug]/_components/fields/RichTextField'
import { Counter, Hint, INPUT, Label, TEXTAREA } from '../../[slug]/_components/fields/ui'
import { PostSidebar } from './_components/PostSidebar'

export interface PostDraft {
  title: string
  excerpt: string
  content: RichText
  image: { src: string; alt: string }
  externalLink: string
  isPublished: boolean
  /** yyyy-mm-dd: the date the post shows, which orders the news. */
  date: string
}

export type ChangePost = (patch: Partial<PostDraft>) => void

/** A news post, written like WordPress's post editor: the words on the left, how it's published on the right. */
export function PostEditorClient({ id, initial, canDelete }: { id: string | null; initial: PostDraft; canDelete: boolean }) {
  const router = useRouter()
  const justSaved = useSearchParams().get('saved')
  const [post, setPost] = useState(initial)
  const [saved, setSaved] = useState(initial)
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(
    justSaved
      ? { text: justSaved === 'published' ? 'Published. It’s on the website now.' : 'Saved as a draft. Only Studio can see it.' }
      : null
  )
  const [pending, startTransition] = useTransition()
  const dirty = JSON.stringify(post) !== JSON.stringify(saved)

  const change: ChangePost = (patch) => {
    setPost((p) => ({ ...p, ...patch }))
    setMessage(null)
  }

  // like the page editor, the browser warns before unsaved words are lost
  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  /** Saves the post, published or as a draft. */
  const save = (isPublished: boolean) =>
    startTransition(async () => {
      const next = { ...post, isPublished }
      const result = await savePost(id, next)
      if (result.success === false) return setMessage({ text: result.error, error: true })
      setPost(next)
      setSaved(next)
      setMessage({
        text: isPublished
          ? post.isPublished
            ? 'Updated. The changes are live.'
            : 'Published. It’s on the website now.'
          : 'Saved as a draft. Only Studio can see it.'
      })
      // a new post moves to its own address, where the editor opens afresh, so the message goes along with it
      if (!id) router.replace(`/admin/studio/posts/${result.id}?saved=${isPublished ? 'published' : 'draft'}`)
      router.refresh()
    })

  return (
    <div className="flex h-full min-h-0 flex-col bg-white border border-neutral-300 text-sm">
      <div className="flex shrink-0 items-center gap-3 border-b border-neutral-300 px-4 py-3">
        <Link
          href="/admin/studio/posts"
          className="flex items-center gap-1.5 text-xs font-medium text-blaze-text hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> All posts
        </Link>
        <h1 className="text-base font-semibold text-neutral-900">{id ? 'Edit post' : 'New post'}</h1>
        {dirty && <span className="text-xs text-amber-700">Unsaved changes</span>}
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto 990:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="grid content-start gap-5 p-6">
          <div className="grid gap-1.5">
            <Label htmlFor="post-title" extra={<Counter value={post.title} max={200} />}>
              Title
            </Label>
            <input
              id="post-title"
              value={post.title}
              maxLength={200}
              onChange={(e) => change({ title: e.target.value })}
              placeholder="The Pops announces…"
              className={`${INPUT} h-11 text-lg font-semibold`}
            />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="post-excerpt" optional extra={<Counter value={post.excerpt} max={400} />}>
              Summary
            </Label>
            <textarea
              id="post-excerpt"
              value={post.excerpt}
              maxLength={400}
              onChange={(e) => change({ excerpt: e.target.value })}
              placeholder="A sentence or two for the news cards and search engines."
              className={TEXTAREA}
            />
            <Hint>Shown on the news cards. Left blank, the start of the article is used.</Hint>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="post-body">Article</Label>
            <RichTextField
              id="post-body"
              label="Article"
              value={post.content}
              onChange={(content) => change({ content })}
              placeholder="Write the article…"
              long
            />
            <Hint>Paragraphs, subheadings, bulleted lists, bold, italic and links.</Hint>
          </div>
        </div>

        <PostSidebar id={id} post={post} change={change} save={save} pending={pending} message={message} canDelete={canDelete} />
      </div>
    </div>
  )
}
