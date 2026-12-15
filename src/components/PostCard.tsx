import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatRelativeTime } from '../lib/formatRelativeTime'
import { reportPost } from '../lib/queries'
import { useAuth } from '../hooks/useAuth'
import type { Post } from '../types'
import ShareButton from './ShareButton'
import VoteButtons from './VoteButtons'

interface PostCardProps {
  post: Post
}

function PostCard({ post }: PostCardProps) {
  const { user, loading: authLoading } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [reportSubmitting, setReportSubmitting] = useState(false)
  const [reported, setReported] = useState(false)
  const [reportError, setReportError] = useState<string | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuOpen) {
      return
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
    }
  }, [menuOpen])

  const handleReport = async () => {
    if (!user || reportSubmitting) {
      return
    }

    setReportSubmitting(true)
    setReportError(null)
    try {
      await reportPost(post.id)
      setReported(true)
      setMenuOpen(false)
    } catch (error) {
      setReportError(
        error instanceof Error
          ? error.message
          : 'Laporan gagal dikirim. Silakan coba lagi.',
      )
    } finally {
      setReportSubmitting(false)
    }
  }

  return (
    <article className="space-y-3 rounded-3xl border border-forest/20 bg-white p-5 shadow-sm transition hover:border-forest/50">
      <header className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-forest bg-mint text-xs font-bold text-forest"
            aria-hidden="true"
          >
            {post.author.displayName
              .split(' ')
              .map((part) => part[0])
              .slice(0, 2)
              .join('')}
          </div>
          <div className="flex min-w-0 flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-2">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-slate-800 sm:text-sm">
                {post.author.displayName}
              </span>
              <span className="text-[11px] text-slate-400">
                @{post.author.username}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <span className="hidden sm:inline" aria-hidden="true">
                ·
              </span>
              <Link
                to={`/p/${post.community.slug}`}
                className="rounded-full border border-forest/20 bg-mint/60 px-2 py-0.5 text-[10px] font-semibold text-forest"
              >
                p/{post.community.name}
              </Link>
              <time dateTime={post.createdAt}>
                · {formatRelativeTime(post.createdAt)}
              </time>
            </div>
          </div>
        </div>
        <div ref={menuRef} className="relative shrink-0">
          <button
            type="button"
            aria-label="Menu postingan"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
            className="rounded-full p-1.5 text-slate-400 transition hover:bg-mint/50 hover:text-forest"
          >
            <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
            </svg>
          </button>

          {menuOpen ? (
            <div
              role="menu"
              className="absolute right-0 z-20 mt-1 w-44 rounded-xl border border-slate-200 bg-white p-1 shadow-lg"
            >
              {authLoading ? (
                <p className="px-3 py-2 text-xs text-slate-500">Memuat...</p>
              ) : !user ? (
                <Link
                  role="menuitem"
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-lg px-3 py-2 text-left text-xs font-semibold text-crimson transition hover:bg-red-50"
                >
                  Laporkan postingan
                </Link>
              ) : user.id === post.authorId ? (
                <p className="px-3 py-2 text-xs text-slate-500">
                  Tidak bisa melaporkan postingan sendiri
                </p>
              ) : reported ? (
                <p role="status" className="px-3 py-2 text-xs font-semibold text-forest">
                  Laporan telah dikirim
                </p>
              ) : (
                <button
                  type="button"
                  role="menuitem"
                  disabled={reportSubmitting}
                  onClick={() => void handleReport()}
                  className="w-full rounded-lg px-3 py-2 text-left text-xs font-semibold text-crimson transition hover:bg-red-50 disabled:opacity-60"
                >
                  {reportSubmitting ? 'Mengirim...' : 'Laporkan postingan'}
                </button>
              )}
              {reportError ? (
                <p role="alert" className="px-3 py-2 text-xs text-crimson">
                  {reportError}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
      </header>

      <div className="space-y-2">
        <h2 className="text-sm font-bold leading-snug text-slate-800 sm:text-base">
          <Link
            to={`/post/${post.id}`}
            className="text-slate-800 transition hover:text-forest"
          >
            {post.title}
          </Link>
        </h2>
        <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
          {post.body}
        </p>
        {post.imageUrl ? (
          <Link to={`/post/${post.id}`} aria-label={`Buka ${post.title}`}>
            <img
              src={post.imageUrl}
              alt=""
              loading="lazy"
              className="max-h-80 w-full rounded-2xl border border-slate-100 object-cover"
            />
          </Link>
        ) : null}
      </div>

      <div className="flex items-center gap-2 border-t border-slate-100 pt-2">
        <VoteButtons
          targetId={post.id}
          targetType="post"
          score={post.score}
          viewerVote={post.viewerVote}
        />
        <Link
          to={`/post/${post.id}`}
          className="rounded-full border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-mint hover:text-forest"
        >
          {post.commentCount} Komentar
        </Link>
        <ShareButton
          postId={post.id}
          title={post.title}
          className="ml-auto rounded-full border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-mint hover:text-forest"
        >
          <span className="hidden sm:inline">Bagikan</span>
          <span className="sm:hidden" aria-label="Bagikan">
            ↗
          </span>
        </ShareButton>
      </div>
    </article>
  )
}

export default PostCard
