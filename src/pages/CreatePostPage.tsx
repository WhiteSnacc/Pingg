import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PostForm from '../components/PostForm'
import type { PostFormValues } from '../components/PostForm'
import Navbar from '../components/Navbar'
import { useAuth } from '../hooks/useAuth'
import { createPost, getSubpinggs } from '../lib/queries'
import type { Subpingg } from '../types'

function CreatePostPage() {
  const { user, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [communities, setCommunities] = useState<Subpingg[]>([])
  const [loadingCommunities, setLoadingCommunities] = useState(true)
  const [communityError, setCommunityError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    void getSubpinggs()
      .then((data) => {
        if (active) {
          setCommunities(data)
          setLoadingCommunities(false)
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setCommunityError(
            error instanceof Error
              ? error.message
              : 'Daftar Subpingg gagal dimuat.',
          )
          setLoadingCommunities(false)
        }
      })
    return () => {
      active = false
    }
  }, [])

  const handleSubmit = async (values: PostFormValues) => {
    if (!user || !values.subpinggId) {
      throw new Error('Masuk dan pilih Subpingg untuk membuat postingan.')
    }
    const postId = await createPost({
      subpinggId: values.subpinggId,
      authorId: user.id,
      title: values.title,
      body: values.body,
      imageUrl: values.imageUrl,
      videoUrl: values.videoUrl,
    })
    navigate(`/post/${postId}`)
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <Navbar />
      <main className="page-content mx-auto max-w-3xl px-4 py-6">
        <Link to="/" className="text-sm font-semibold text-forest">
          ← Kembali ke feed
        </Link>
        <section className="mt-4 rounded-3xl border border-forest/20 bg-white p-5 shadow-sm sm:p-7">
          <h1 className="text-2xl font-bold text-slate-800">Buat postingan</h1>
          {authLoading ? (
            <p role="status" className="mt-4 text-sm text-slate-500">
              Memeriksa sesi...
            </p>
          ) : !user ? (
            <p className="mt-4 text-sm text-slate-600">
              <Link to="/login" className="font-semibold text-forest underline">
                Masuk
              </Link>{' '}
              untuk membuat postingan.
            </p>
          ) : communityError ? (
            <p role="alert" className="mt-4 text-sm text-crimson">
              {communityError}
            </p>
          ) : loadingCommunities ? (
            <p role="status" className="mt-4 text-sm text-slate-500">
              Memuat Subpingg...
            </p>
          ) : communities.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              Belum ada Subpingg untuk menerbitkan post.
            </p>
          ) : (
            <PostForm
              mode="create"
              communities={communities}
              initialValues={{
                title: '',
                body: '',
                imageUrl: '',
                videoUrl: '',
              }}
              onSubmit={handleSubmit}
            />
          )}
        </section>
      </main>
    </div>
  )
}

export default CreatePostPage
