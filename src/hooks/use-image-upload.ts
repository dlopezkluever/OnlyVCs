import { useState } from 'react'

import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/stores/auth-store'

export function useImageUpload(bucket: 'avatars' | 'covers' | 'posts') {
  const user = useAuthStore((s) => s.user)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function upload(file: File): Promise<string | null> {
    if (!user) {
      setError('You must be logged in to upload')
      return null
    }

    setIsUploading(true)
    setError(null)

    const ext = file.name.split('.').pop() ?? 'jpg'
    const path = `${user.id}/${Date.now()}.${ext}`

    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(path, file, { upsert: true })

    if (uploadError) {
      setError(uploadError.message)
      setIsUploading(false)
      return null
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from(bucket).getPublicUrl(path)

    setIsUploading(false)
    return publicUrl
  }

  return { upload, isUploading, error }
}
