import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { isModerator } from '../lib/queries'
import type { Subpingg } from '../types'

interface SubpinggHeaderProps {
  community: Subpingg
}

function SubpinggHeader({ community }: SubpinggHeaderProps) {
  const { user, loading: authLoading } = useAuth()
  const moderatorKey = `${community.id}:${user?.id ?? ''}`
  const [moderatorState, setModeratorState] = useState<{
    key: string
    status: 'loading' | 'moderator' | 'not-moderator' | 'error'
  }>({ key: '', status: 'loading' })

  useEffect(() => {
    if (authLoading || !user) {
      return
    }

    let active = true
    void isModerator(community.id, user.id)
      .then((moderator) => {
        if (active) {
          setModeratorState({
            key: moderatorKey,
            status: moderator ? 'moderator' : 'not-moderator',
          })
        }
      })
      .catch(() => {
        if (active) {
          setModeratorState({ key: moderatorKey, status: 'error' })
        }
      })
    return () => {
      active = false
    }
  }, [authLoading, community.id, moderatorKey, user])

  const moderatorStatus =
    authLoading
      ? 'loading'
      : !user
        ? 'not-moderator'
        : moderatorState.key === moderatorKey
          ? moderatorState.status
          : 'loading'

  return (
    <header className="flex flex-col gap-4 rounded-3xl border border-forest/20 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-7">
      <div className="flex items-center gap-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-mint text-xl font-bold uppercase text-forest sm:h-20 sm:w-20">
          {community.name.slice(0, 2)}
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-forest">
            p/{community.name}
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-800">
            {community.name}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {community.description ?? 'Ruang diskusi komunitas Pingg!'}
          </p>
        </div>
      </div>
      {moderatorStatus === 'moderator' ? (
        <Link
          to={`/p/${community.slug}/mod`}
          className="shrink-0 rounded-full bg-forest px-4 py-2 text-center text-sm font-bold text-white transition hover:bg-green-700"
        >
          Moderasi
        </Link>
      ) : moderatorStatus === 'loading' ? (
        <p role="status" className="text-sm text-slate-500">
          Memeriksa akses moderasi...
        </p>
      ) : moderatorStatus === 'error' ? (
        <p role="alert" className="text-sm text-crimson">
          Status moderator gagal dimuat.
        </p>
      ) : null}
    </header>
  )
}

export default SubpinggHeader
