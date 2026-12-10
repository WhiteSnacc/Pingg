import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import PostForm from '../components/PostForm'
import Navbar from '../components/Navbar'
import { useAuth } from '../hooks/useAuth'
import { getPostDetail, updatePost } from '../lib/queries'
import type { PostDetail } from '../types'

type EditPostState =
  | { key: string; status: 'loading' }
  | { key: string; status: 'error'; message: string }
  | { key: string; status: 'success'; post: PostDetail | null }

function EditPostPage() {
  const { id } = useParams()
  const { user, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [reloadToken, setReloadToken] = useState(0)
  const requestKey = `${id ?? ''}:${user?.id ?? ''}:${reloadToken}`
  const [state, setState] = useState<EditPostState>({
    key: '',
    status: 'loading',
  })

  useEffect(() => {
    if (!id || !user) {
      return
    }
    let active = true
    void getPostDetail(id)
      .then((post) => {
        if (active) {
          setState({ key: requestKey, status: 'success', post })
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setState({
            key: requestKey,
            status: 'error',
            message:
              error instanceof Error
                ? error.message
                : 'Postingan gagal dimuat.',
          })
        }
      })
    return () => {
      active = false
    }
  }, [id, requestKey, user])

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-800">
        <Navbar />
        <main className="mx-auto max-w-3xl px-4 py-16 text-center">
          <p role="status" className="text-sm text-slate-500">
            Memeriksa sesi...
          </p>
        </main>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (!id) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-800">
        <Navbar />
        <main className="mx-auto max-w-3xl px-4 py-16 text-center">
          <h1 className="text-2xl font-bold">Post tidak ditemukan</h1>
          <Link to="/" className="mt-4 inline-block text-forest">
            Kembali ke feed
          </Link>
        </main>
      </div>
    )
  }

  if (state.status === 'loading' || state.key !== requestKey) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-800">
        <Navbar />
        <main className="mx-auto max-w-3xl px-4 py-16 text-center">
          <p role="status" className="text-sm text-slate-500">
            Memuat postingan...
          </p>
        </main>
      </div>
    )
  }

  if (state.status === 'error') {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-800">
        <Navbar />
        <main className="mx-auto max-w-3xl px-4 py-16 text-center">
          <p role="alert" className="text-sm text-crimson">
            {state.message}
          </p>
          <button
            type="button"
            className="mt-4 text-sm font-semibold text-forest underline"
            onClick={() => setReloadToken((token) => token + 1)}
          >
            Coba lagi
          </button>
        </main>
      </div>
    )
  }

  if (!state.post) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-800">
        <Navbar />
        <main className="mx-auto max-w-3xl px-4 py-16 text-center">
          <h1 className="text-2xl font-bold">Post tidak ditemukan</h1>
          <Link to="/" className="mt-4 inline-block text-forest">
            Kembali ke feed
          </Link>
        </main>
      </div>
    )
  }

  if (state.post.authorId !== user.id) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-800">
        <Navbar />
        <main className="mx-auto max-w-3xl px-4 py-16 text-center">
          <p role="alert" className="text-sm text-crimson">
            Kamu tidak berhak mengedit post ini
          </p>
          <Link
            to={`/post/${id}`}
            className="mt-4 inline-block text-sm font-semibold text-forest underline"
          >
            Kembali ke post
          </Link>
        </main>
      </div>
    )
  }

  const post = state.post
  const handleSubmit = async (values: {
    title: string
    body: string | null
    imageUrl: string | null
    videoUrl: string | null
  }) => {
    await updatePost(post.id, {
      title: values.title,
      body: values.body,
      image_url: values.imageUrl,
      video_url: values.videoUrl,
    })
    navigate(`/post/${post.id}`)
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <Navbar />
      <main className="page-content mx-auto max-w-3xl px-4 py-6">
        <Link
          to={`/post/${post.id}`}
          className="text-sm font-semibold text-forest"
        >
          ← Kembali ke post
        </Link>
        <section className="mt-4 rounded-3xl border border-forest/20 bg-white p-5 shadow-sm sm:p-7">
          <h1 className="text-2xl font-bold text-slate-800">Edit postingan</h1>
          <PostForm
            mode="edit"
            subpinggName={post.community.name}
            initialValues={{
              title: post.title,
              body: post.body,
              imageUrl: post.imageUrl,
              videoUrl: post.youtubeUrl,
            }}
            onSubmit={handleSubmit}
          />
        </section>
      </main>
    </div>
  )
}

export default EditPostPage
