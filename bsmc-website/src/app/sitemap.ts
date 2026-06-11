import type { MetadataRoute } from 'next'

const BASE_URL = 'https://bsmc.sa'

// Static pages
const staticPages: MetadataRoute.Sitemap = [
  { url: BASE_URL, lastModified: new Date(), changeFrequency: 'weekly', priority: 1.0 },
  { url: `${BASE_URL}/about`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.8 },
  { url: `${BASE_URL}/services`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.9 },
  { url: `${BASE_URL}/work`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.8 },
  { url: `${BASE_URL}/events`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.7 },
  { url: `${BASE_URL}/blog`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.8 },
  { url: `${BASE_URL}/careers`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.7 },
  { url: `${BASE_URL}/contact`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Dynamic work/portfolio pages
  const workPages: MetadataRoute.Sitemap = []
  let blogPages: MetadataRoute.Sitemap = []

  try {
    const [techRes, marketingRes, blogRes] = await Promise.all([
      fetch(`${BASE_URL}/data/tech.json`, { next: { revalidate: 3600 } }).catch(() => null),
      fetch(`${BASE_URL}/data/marketing.json`, { next: { revalidate: 3600 } }).catch(() => null),
      fetch(`${BASE_URL}/data/blog.json`, { next: { revalidate: 3600 } }).catch(() => null),
    ])

    if (techRes?.ok) {
      const tech = await techRes.json()
      workPages.push(...(tech as { slug?: string; updatedAt?: string; createdAt?: string }[])
        .filter(p => p.slug)
        .map(p => ({
          url: `${BASE_URL}/work/${p.slug}`,
          lastModified: p.updatedAt ? new Date(p.updatedAt) : new Date(),
          changeFrequency: 'monthly' as const,
          priority: 0.6,
        })))
    }

    if (marketingRes?.ok) {
      const marketing = await marketingRes.json()
      workPages.push(...(marketing as { slug?: string; updatedAt?: string }[])
        .filter(p => p.slug)
        .map(p => ({
          url: `${BASE_URL}/work/${p.slug}`,
          lastModified: p.updatedAt ? new Date(p.updatedAt) : new Date(),
          changeFrequency: 'monthly' as const,
          priority: 0.6,
        })))
    }

    if (blogRes?.ok) {
      const posts = await blogRes.json()
      blogPages = (posts as { slug?: string; publishedAt?: string }[])
        .filter(p => p.slug)
        .map(p => ({
          url: `${BASE_URL}/blog/${p.slug}`,
          lastModified: p.publishedAt ? new Date(p.publishedAt) : new Date(),
          changeFrequency: 'weekly' as const,
          priority: 0.7,
        }))
    }
  } catch {
    // If data fetch fails, just return static pages
  }

  return [...staticPages, ...workPages, ...blogPages]
}
