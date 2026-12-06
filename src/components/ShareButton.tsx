import { useState } from 'react'
import type { ReactNode } from 'react'

interface ShareButtonProps {
  postId: string
  title: string
  className: string
  children: ReactNode
}

function ShareButton({
  postId,
  title,
  className,
  children,
}: ShareButtonProps) {
  const [sharing, setSharing] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleShare = async () => {
    const url = new URL(
      `/post/${encodeURIComponent(postId)}`,
      window.location.origin,
    ).toString()
    setSharing(true)
    setMessage(null)
    setError(null)

    try {
      if (navigator.share) {
        try {
          await navigator.share({ title, url })
          setMessage('Link dibagikan.')
          return
        } catch (shareError) {
          if (shareError instanceof Error && shareError.name === 'AbortError') {
            return
          }
        }
      }
      await navigator.clipboard.writeText(url)
      setMessage('Link disalin.')
    } catch (shareError) {
      setError(
        shareError instanceof Error
          ? shareError.message
          : 'Link tidak bisa dibagikan atau disalin.',
      )
    } finally {
      setSharing(false)
    }
  }

  return (
    <>
      <button
        type="button"
        aria-label={`Bagikan postingan: ${title}`}
        disabled={sharing}
        className={`${className} disabled:cursor-wait disabled:opacity-60`}
        onClick={() => void handleShare()}
      >
        {sharing ? 'Membagikan...' : children}
      </button>
      {message ? (
        <span role="status" className="text-xs text-forest">
          {message}
        </span>
      ) : null}
      {error ? (
        <span role="alert" className="text-xs text-crimson">
          {error}
        </span>
      ) : null}
    </>
  )
}

export default ShareButton
