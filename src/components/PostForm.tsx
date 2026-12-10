import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Subpingg } from '../types'
import { getYouTubeEmbedUrl } from '../lib/youtube'

export interface PostFormValues {
  subpinggId: string | null
  title: string
  body: string | null
  imageUrl: string | null
  videoUrl: string | null
}

interface PostFormProps {
  mode: 'create' | 'edit'
  initialValues: {
    title: string
    body: string | null
    imageUrl: string | null
    videoUrl: string | null
  }
  communities?: Subpingg[]
  initialSubpinggId?: string
  subpinggName?: string
  onSubmit: (values: PostFormValues) => Promise<void>
}

function PostForm({
  mode,
  initialValues,
  communities,
  initialSubpinggId,
  subpinggName,
  onSubmit,
}: PostFormProps) {
  const [subpinggId, setSubpinggId] = useState(
    initialSubpinggId ?? communities?.[0]?.id ?? '',
  )
  const [title, setTitle] = useState(initialValues.title)
  const [body, setBody] = useState(initialValues.body ?? '')
  const [imageUrl, setImageUrl] = useState(initialValues.imageUrl ?? '')
  const [videoUrl, setVideoUrl] = useState(initialValues.videoUrl ?? '')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const normalizedTitle = title.trim()
    if (!normalizedTitle || normalizedTitle.length > 300) {
      setSubmitError('Judul wajib diisi dan maksimal 300 karakter.')
      return
    }

    const normalizedVideoUrl = videoUrl.trim()
    if (
      normalizedVideoUrl &&
      !getYouTubeEmbedUrl(normalizedVideoUrl)
    ) {
      setSubmitError('Gunakan URL video YouTube yang valid.')
      return
    }

    if (mode === 'create' && !subpinggId) {
      setSubmitError('Pilih Subpingg untuk postingan ini.')
      return
    }

    setSubmitting(true)
    setSubmitError(null)
    try {
      await onSubmit({
        subpinggId: mode === 'create' ? subpinggId : null,
        title: normalizedTitle,
        body: body.trim() || null,
        imageUrl: imageUrl.trim() || null,
        videoUrl: normalizedVideoUrl || null,
      })
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : 'Post gagal disimpan.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form
      className="mt-5 space-y-4"
      onSubmit={(event) => void handleSubmit(event)}
    >
      {mode === 'create' ? (
        <div>
          <label
            htmlFor="post-subpingg"
            className="mb-1 block text-sm font-semibold text-slate-600"
          >
            Subpingg
          </label>
          <select
            id="post-subpingg"
            required
            value={subpinggId}
            onChange={(event) => setSubpinggId(event.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm focus:border-forest focus:outline-none"
          >
            {communities?.map((community) => (
              <option key={community.id} value={community.id}>
                p/{community.name}
              </option>
            ))}
          </select>
        </div>
      ) : (
        <div>
          <span className="mb-1 block text-sm font-semibold text-slate-600">
            Subpingg
          </span>
          <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
            p/{subpinggName}
          </p>
        </div>
      )}
      <div>
        <label
          htmlFor="post-title"
          className="mb-1 block text-sm font-semibold text-slate-600"
        >
          Judul
        </label>
        <input
          id="post-title"
          required
          minLength={1}
          maxLength={300}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-forest focus:outline-none"
        />
      </div>
      <div>
        <label
          htmlFor="post-body"
          className="mb-1 block text-sm font-semibold text-slate-600"
        >
          Isi post
        </label>
        <textarea
          id="post-body"
          rows={6}
          maxLength={10000}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-forest focus:outline-none"
        />
      </div>
      <div>
        <label
          htmlFor="post-image-url"
          className="mb-1 block text-sm font-semibold text-slate-600"
        >
          URL gambar (opsional)
        </label>
        <input
          id="post-image-url"
          type="url"
          value={imageUrl}
          onChange={(event) => setImageUrl(event.target.value)}
          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-forest focus:outline-none"
        />
      </div>
      <div>
        <label
          htmlFor="post-video-url"
          className="mb-1 block text-sm font-semibold text-slate-600"
        >
          URL video YouTube (opsional)
        </label>
        <input
          id="post-video-url"
          type="url"
          value={videoUrl}
          onChange={(event) => setVideoUrl(event.target.value)}
          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-forest focus:outline-none"
        />
      </div>
      {submitError ? (
        <p role="alert" className="text-sm text-crimson">
          {submitError}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={submitting}
        className="rounded-full bg-forest px-5 py-2.5 text-sm font-bold text-white transition hover:bg-green-700 disabled:opacity-60"
      >
        {submitting
          ? mode === 'create'
            ? 'Menerbitkan...'
            : 'Menyimpan...'
          : mode === 'create'
            ? 'Terbitkan post'
            : 'Simpan perubahan'}
      </button>
    </form>
  )
}

export default PostForm
