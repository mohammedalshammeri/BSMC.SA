'use client'

import { useState, useRef } from 'react'
import { cn } from '@/lib/utils'

interface FileUploadProps {
  folder: string              // e.g. "videos/tech" or "images/portfolio/tech/project-name"
  accept?: string             // e.g. "video/*" or "image/*"
  label?: string
  onUploaded?: (url: string) => void
}

export function FileUpload({ folder, accept = 'image/*,video/*', label = 'ارفع ملف', onUploaded }: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [lastUrl, setLastUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  const upload = async (file: File) => {
    setUploading(true)
    setError(null)
    setProgress(10)

    const fd = new FormData()
    fd.append('file', file)
    fd.append('folder', folder)

    try {
      const xhr = new XMLHttpRequest()
      xhr.open('POST', '/api/admin/upload')
      // JWT cookie is sent automatically by the browser

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) setProgress(Math.round((e.loaded / e.total) * 90))
      }

      xhr.onload = () => {
        setProgress(100)
        if (xhr.status === 200) {
          const data = JSON.parse(xhr.responseText)
          setLastUrl(data.url)
          onUploaded?.(data.url)
        } else {
          setError('فشل الرفع — تحقق من كلمة السر أو نوع الملف')
        }
        setUploading(false)
        setTimeout(() => setProgress(0), 1000)
      }

      xhr.onerror = () => {
        setError('خطأ في الشبكة')
        setUploading(false)
      }

      xhr.send(fd)
    } catch {
      setError('حدث خطأ')
      setUploading(false)
    }
  }

  const handleFiles = (files: FileList | null) => {
    if (files && files[0]) upload(files[0])
  }

  return (
    <div className="space-y-2">
      <div
        onClick={() => !uploading && inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => { e.preventDefault(); setIsDragging(false); handleFiles(e.dataTransfer.files) }}
        className={cn(
          'border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all duration-200',
          isDragging ? 'border-[#63A59F] bg-[#63A59F]/8' : 'border-white/10 hover:border-[#63A59F]/40 hover:bg-white/[0.02]',
          uploading && 'pointer-events-none opacity-70'
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        <div className="text-3xl mb-2">{uploading ? '⏳' : '📎'}</div>
        <p className="text-white/60 text-sm font-medium">{uploading ? `جاري الرفع... ${progress}%` : label}</p>
        <p className="text-white/20 font-mono text-xs mt-1">
          {accept.includes('video') ? 'MP4, MOV, WEBM' : 'JPG, PNG, WEBP'}
          {accept === 'image/*,video/*' ? ' & MP4, MOV' : ''}
          {' — اسحب وأفلت أو انقر'}
        </p>

        {/* Progress bar */}
        {uploading && (
          <div className="mt-4 h-1 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#63A59F] transition-all duration-200 rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </div>

      {error && <p className="text-red-400 text-xs font-mono bg-red-400/8 border border-red-400/20 rounded-xl px-4 py-2">{error}</p>}

      {lastUrl && !uploading && (
        <div className="bg-[#63A59F]/8 border border-[#63A59F]/20 rounded-xl px-4 py-3 flex items-center justify-between gap-3">
          <p className="text-[#63A59F] font-mono text-xs truncate">{lastUrl}</p>
          <button
            onClick={() => { navigator.clipboard.writeText(lastUrl); }}
            className="text-white/40 hover:text-white text-xs font-mono shrink-0"
            title="نسخ المسار"
          >
            📋 نسخ
          </button>
        </div>
      )}
    </div>
  )
}

/* ─── URL Input with copy-paste support ─────────────────── */
export function MediaInput({
  label,
  value,
  onChange,
  placeholder,
  folder,
  accept = 'image/*',
}: {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  folder: string
  accept?: string
}) {
  return (
    <div className="space-y-2">
      <label className="text-white/50 text-xs font-mono uppercase tracking-wider">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || `/images/portfolio/${folder}/your-image.jpg`}
        className="w-full bg-white/[0.07] border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#63A59F] transition-colors font-mono"
        dir="ltr"
      />
      <FileUpload
        folder={folder}
        accept={accept}
        label={`أو ارفع ${accept.includes('video') ? 'فيديو' : 'صورة'} جديد`}
        onUploaded={onChange}
      />
    </div>
  )
}
