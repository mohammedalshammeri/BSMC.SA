import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/requireAuth'
import { getData, setData, initDb } from '@/lib/db'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'

let dbReady = false
async function ensureDb() {
  if (!dbReady) { await initDb(); dbReady = true }
}

/** POST /api/admin/hr/employees/[id]/avatar — upload employee photo */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth('hr_employees')
  if (auth.error) return auth.error

  const { id } = await params
  await ensureDb()

  const formData = await req.formData()
  const file = formData.get('file') as File | null
  if (!file) {
    return NextResponse.json({ error: 'الملف مطلوب' }, { status: 400 })
  }

  // Validate type
  const ext = path.extname(file.name).toLowerCase()
  if (!['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) {
    return NextResponse.json({ error: 'نوع الملف غير مدعوم (jpg, png, webp فقط)' }, { status: 400 })
  }

  // Max 5MB for avatar
  if (file.size > 5 * 1024 * 1024) {
    return NextResponse.json({ error: 'حجم الصورة كبير جداً (الحد 5MB)' }, { status: 400 })
  }

  // Check employee exists
  const employees = (await getData('hr_employees')) as any[]
  const idx = employees.findIndex((e: any) => e.id === id)
  if (idx === -1) {
    return NextResponse.json({ error: 'الموظف غير موجود' }, { status: 404 })
  }

  // Save file
  const safeName = `${id}_${Date.now()}${ext}`
  const dir = path.join(process.cwd(), 'public', 'images', 'employees')
  await mkdir(dir, { recursive: true })
  const filePath = path.join(dir, safeName)

  const bytes = await file.arrayBuffer()
  await writeFile(filePath, Buffer.from(bytes))

  const photoUrl = `/images/employees/${safeName}`

  // Update employee record
  employees[idx].photo = photoUrl
  await setData('hr_employees', employees)

  return NextResponse.json({ success: true, url: photoUrl })
}
