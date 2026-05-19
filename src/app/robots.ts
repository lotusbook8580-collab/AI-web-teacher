import { MetadataRoute } from 'next';

const BASE_URL = 'https://ai-matching.example.com';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/api/', '/mypage', '/booking/'],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
