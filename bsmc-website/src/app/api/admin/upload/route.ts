import { NextRequest, NextResponse } from 'next/server'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'
import { requireAuth } from '@/lib/requireAuth'

export async function POST(req: NextRequest) {
  const auth = await requireAuth()
  if (auth.error) return auth.error

  const formData = await req.formData()
  const file = formData.get('file') as File | null
  const folder = formData.get('folder') as string | null

  if (!file || !folder) {
    return NextResponse.json({ error: 'file and folder are required' }, { status: 400 })
  }

  // Sanitize folder path — only allow alphanumeric, slashes, hyphens, underscores
  const safeFolderRegex = /^[\w\-\/]+$/
  if (!safeFolderRegex.test(folder)) {
    return NextResponse.json({ error: 'Invalid folder path' }, { status: 400 })
  }

  // Sanitize filename
  const originalName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, '_')
  const ext = path.extname(originalName).toLowerCase()
  const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.mp4', '.mov', '.webm', '.pdf', '.doc', '.docx', '.xlsx', '.xls']
  if (!allowedExtensions.includes(ext)) {
    return NextResponse.json({ error: 'File type not allowed' }, { status: 400 })
  }

  // Max size: 500MB
  const MAX_SIZE = 500 * 1024 * 1024
  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: 'File too large (max 500MB)' }, { status: 400 })
  }

  const bytes = await file.arrayBuffer()
  const buffer = Buffer.from(bytes)

  const publicDir = path.join(process.cwd(), 'public', folder)
  await mkdir(publicDir, { recursive: true })

  const filePath = path.join(publicDir, originalName)
  await writeFile(filePath, buffer)

  const publicUrl = `/${folder}/${originalName}`
  return NextResponse.json({ url: publicUrl })
}
