export type AdminDataItem = {
  id: string | number
}

export async function upsertAdminItem<T extends AdminDataItem>(section: string, item: T): Promise<T> {
  const res = await fetch(`/api/admin/data?section=${encodeURIComponent(section)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: item.id, item }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error ?? 'Failed to save item')
  return data.item as T
}

export async function deleteAdminItem(section: string, id: string | number): Promise<void> {
  const res = await fetch(`/api/admin/data?section=${encodeURIComponent(section)}&id=${encodeURIComponent(String(id))}`, {
    method: 'DELETE',
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error ?? 'Failed to delete item')
}

export async function syncAdminItems<T extends AdminDataItem>(
  section: string,
  previous: T[],
  next: T[],
): Promise<void> {
  const previousById = new Map(previous.map(item => [String(item.id), item]))
  const nextById = new Map(next.map(item => [String(item.id), item]))

  for (const item of next) {
    const before = previousById.get(String(item.id))
    if (!before || JSON.stringify(before) !== JSON.stringify(item)) {
      await upsertAdminItem(section, item)
    }
  }

  for (const item of previous) {
    if (!nextById.has(String(item.id))) {
      await deleteAdminItem(section, item.id)
    }
  }
}
