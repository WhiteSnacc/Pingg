import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { useAuth } from '../hooks/useAuth'
import {
  getModerationQueue,
  getSubpinggs,
  isModerator,
  setPostStatus,
} from '../lib/queries'
import type { ModerationPostStatus } from '../lib/queries'
import type { Post, Subpingg } from '../types'

type ModerationPageState =
  | { key: string; status: 'loading' }
  | { key: string; status: 'forbidden' }
  | { key: string; status: 'not-found' }
  | { key: string; status: 'error' }
  | {
      key: string
      status: 'success'
      community: Subpingg
      posts: Post[]
    }

const statusLabels: Record<ModerationPostStatus, string> = {
  aktif: 'Aktif',
  menunggu_tinjauan: 'Menunggu tinjauan',
  dihapus_moderator: 'Dihapus moderator',
}

function getStatusLabel(status: string): string {
  switch (status) {
    case 'aktif':
      return statusLabels.aktif
    case 'menunggu_tinjauan':
      return statusLabels.menunggu_tinjauan
    case 'dihapus_moderator':
      return statusLabels.dihapus_moderator
    default:
      return status
  }
}

function ModerationPage() {
  const { subpingg } = useParams()
  const navigate = useNavigate()
  const { user, loading: authLoading } = useAuth()
  const userId = user?.id ?? null
  const [reloadToken, setReloadToken] = useState(0)
  const requestKey = `${subpingg ?? ''}:${userId ?? ''}:${reloadToken}`
  const [state, setState] = useState<ModerationPageState>({
    key: '',
    status: 'loading',
  })
  const [updatingPostId, setUpdatingPostId] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  useEffect(() => {
    if (authLoading || !userId) {
      return
    }

    let active = true
    void (async () => {
      try {
        const communities = await getSubpinggs()
        const community =
          communities.find(
            (item) => item.slug.toLowerCase() === subpingg?.toLowerCase(),
          ) ?? null
        if (!community) {
          if (active) {
            setState({ key: requestKey, status: 'not-found' })
          }
          return
        }

        const moderator = await isModerator(community.id, userId)
        if (!moderator) {
          if (active) {
            setState({ key: requestKey, status: 'forbidden' })
          }
          return
        }

        const posts = await getModerationQueue(community.name)
        if (active) {
          setState({ key: requestKey, status: 'success', community, posts })
        }
      } catch {
        if (active) {
          setState({ key: requestKey, status: 'error' })
        }
      }
    })()

    return () => {
      active = false
    }
  }, [authLoading, reloadToken, requestKey, subpingg, userId])

  const handleStatusChange = async (
    post: Post,
    status: 'aktif' | 'dihapus_moderator',
  ) => {
    const action = status === 'aktif' ? 'menyetujui' : 'menghapus'
    if (!window.confirm(`Apakah Anda yakin ingin ${action} postingan ini?`)) {
      return
    }

    setUpdatingPostId(post.id)
    setActionError(null)
    try {
      await setPostStatus(post.id, status)
      setState((current) =>
        current.status === 'success'
          ? {
              ...current,
              posts: current.posts.map((item) =>
                item.id === post.id ? { ...item, status } : item,
              ),
            }
          : current,
      )
    } catch {
      setActionError('Status postingan gagal diperbarui. Silakan coba lagi.')
    } finally {
      setUpdatingPostId(null)
    }
  }

  const page = (content: ReactNode) => (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <Navbar />
      {content}
    </div>
  )

  const mainClass = 'mx-auto max-w-4xl px-4 py-10'
  const currentState =
    authLoading || (userId && state.key !== requestKey)
      ? { status: 'loading' as const }
      : !userId
        ? { status: 'forbidden' as const }
        : state.key === requestKey
          ? state
          : { status: 'loading' as const }

  if (authLoading || currentState.status === 'loading') {
    return page(
      <main className={`${mainClass} text-center`}>
        <p role="status" className="text-sm text-slate-500">
          Memuat halaman moderasi...
        </p>
      </main>,
    )
  }

  if (currentState.status === 'forbidden') {
    return page(
      <main className={`${mainClass} text-center`}>
        <h1 className="text-2xl font-bold">Hanya moderator</h1>
        <button
          type="button"
          onClick={() => navigate(subpingg ? `/p/${subpingg}` : '/')}
          className="mt-4 rounded-full bg-forest px-4 py-2 text-sm font-bold text-white transition hover:bg-green-700"
        >
          Kembali
        </button>
      </main>,
    )
  }

  if (currentState.status === 'not-found') {
    return page(
      <main className={`${mainClass} text-center`}>
        <p role="alert" className="text-sm text-crimson">
          Subpingg tidak ditemukan.
        </p>
        <Link
          to="/communities"
          className="mt-4 inline-block text-sm font-semibold text-forest underline"
        >
          Kembali ke komunitas
        </Link>
      </main>,
    )
  }

  if (currentState.status === 'error') {
    return page(
      <main className={`${mainClass} text-center`}>
        <p role="alert" className="text-sm text-crimson">
          Antrian moderasi gagal dimuat.
        </p>
        <button
          type="button"
          onClick={() => setReloadToken((token) => token + 1)}
          className="mt-4 text-sm font-semibold text-forest underline"
        >
          Coba lagi
        </button>
      </main>,
    )
  }

  if (currentState.status !== 'success') {
    return null
  }

  return page(
    <main className={`${mainClass} space-y-5`}>
      <Link
        to={`/p/${currentState.community.slug}`}
        className="text-sm font-semibold text-forest underline"
      >
        ← Kembali ke p/{currentState.community.name}
      </Link>
      <header>
        <h1 className="text-2xl font-bold">Moderasi p/{currentState.community.name}</h1>
        <p className="mt-1 text-sm text-slate-500">
          Tinjau laporan dan status postingan di Subpingg ini.
        </p>
      </header>

      {actionError ? (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-crimson">
          {actionError}
        </p>
      ) : null}

      {currentState.posts.length === 0 ? (
        <p className="rounded-2xl border border-forest/20 bg-white p-6 text-sm text-slate-500">
          Antrian moderasi kosong.
        </p>
      ) : (
        <ul className="space-y-4">
          {currentState.posts.map((post) => {
            return (
              <li
                key={post.id}
                className="space-y-4 rounded-2xl border border-forest/20 bg-white p-5 shadow-sm"
              >
                <div>
                  <h2 className="text-lg font-bold text-slate-800">
                    <Link to={`/post/${post.id}`} className="hover:text-forest">
                      {post.title}
                    </Link>
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Penulis: {post.author.displayName} (@{post.author.username})
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    <time dateTime={post.createdAt}>
                      {new Intl.DateTimeFormat('id-ID', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      }).format(new Date(post.createdAt))}
                    </time>
                    <span className="mx-2" aria-hidden="true">
                      ·
                    </span>
                    Status: {getStatusLabel(post.status)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={updatingPostId === post.id}
                    onClick={() => void handleStatusChange(post, 'aktif')}
                    className="rounded-full bg-forest px-4 py-2 text-sm font-bold text-white transition hover:bg-green-700 disabled:opacity-60"
                  >
                    {updatingPostId === post.id ? 'Memperbarui...' : 'Setujui'}
                  </button>
                  <button
                    type="button"
                    disabled={updatingPostId === post.id}
                    onClick={() =>
                      void handleStatusChange(post, 'dihapus_moderator')
                    }
                    className="rounded-full bg-crimson px-4 py-2 text-sm font-bold text-white transition hover:opacity-90 disabled:opacity-60"
                  >
                    Hapus
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </main>,
  )
}

export default ModerationPage
