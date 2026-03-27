import { cn } from '@/lib/utils'

interface VideoEmbedProps {
  url: string
  className?: string
}

function getEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url)
    const hostname = parsed.hostname

    // YouTube: youtube.com/watch?v=ID or youtu.be/ID
    if (hostname.includes('youtube.com')) {
      const videoId = parsed.searchParams.get('v')
      if (videoId) return `https://www.youtube.com/embed/${videoId}`
    }
    if (hostname.includes('youtu.be')) {
      const videoId = parsed.pathname.slice(1)
      if (videoId) return `https://www.youtube.com/embed/${videoId}`
    }

    // Vimeo: vimeo.com/ID
    if (hostname.includes('vimeo.com')) {
      const videoId = parsed.pathname.split('/').filter(Boolean).pop()
      if (videoId) return `https://player.vimeo.com/video/${videoId}`
    }

    // Loom: loom.com/share/ID
    if (hostname.includes('loom.com')) {
      const videoId = parsed.pathname.split('/').filter(Boolean).pop()
      if (videoId) return `https://www.loom.com/embed/${videoId}`
    }

    return null
  } catch {
    return null
  }
}

export function VideoEmbed({ url, className }: VideoEmbedProps) {
  const embedUrl = getEmbedUrl(url)

  if (!embedUrl) {
    return (
      <div
        className={cn(
          'flex aspect-video items-center justify-center rounded-lg bg-surface-raised text-sm text-text-muted',
          className,
        )}
      >
        Unsupported video URL
      </div>
    )
  }

  return (
    <div className={cn('aspect-video overflow-hidden rounded-lg', className)}>
      <iframe
        src={embedUrl}
        title="Video embed"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className="h-full w-full"
      />
    </div>
  )
}
