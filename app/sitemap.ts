import type { MetadataRoute } from 'next'

const BASE = process.env.NEXT_PUBLIC_APP_URL ?? 'https://resqnet.vercel.app'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url:              BASE,
      lastModified:     new Date(),
      changeFrequency: 'weekly',
      priority:         1,
    },
    {
      url:              `${BASE}/auth/login`,
      lastModified:     new Date(),
      changeFrequency: 'monthly',
      priority:         0.8,
    },
    {
      url:              `${BASE}/auth/signup`,
      lastModified:     new Date(),
      changeFrequency: 'monthly',
      priority:         0.8,
    },
    {
      url:              `${BASE}/dashboard`,
      lastModified:     new Date(),
      changeFrequency: 'always',
      priority:         0.9,
    },
    {
      url:              `${BASE}/map`,
      lastModified:     new Date(),
      changeFrequency: 'always',
      priority:         0.9,
    },
    {
      url:              `${BASE}/sos`,
      lastModified:     new Date(),
      changeFrequency: 'always',
      priority:         1,
    },
    {
      url:              `${BASE}/ai-chat`,
      lastModified:     new Date(),
      changeFrequency: 'weekly',
      priority:         0.7,
    },
    {
      url:              `${BASE}/prediction`,
      lastModified:     new Date(),
      changeFrequency: 'always',
      priority:         0.8,
    },
    {
      url:              `${BASE}/volunteers`,
      lastModified:     new Date(),
      changeFrequency: 'always',
      priority:         0.7,
    },
    {
      url:              `${BASE}/command-center`,
      lastModified:     new Date(),
      changeFrequency: 'always',
      priority:         0.6,
    },
  ]
}
