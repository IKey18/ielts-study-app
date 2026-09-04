import type { MetadataRoute } from 'next';

/**
 * Web app manifest — lets the site be installed to a phone's home screen
 * ("Add to Home Screen" on iOS Safari / Android Chrome) and open without
 * browser chrome. Served at /manifest.webmanifest and linked automatically.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'IELTS Study',
    short_name: 'IELTS',
    description: '4技能統合IELTS学習アプリ — 単語SRS・Reading・Listening・Writing・Speaking + AI採点',
    start_url: '/dashboard',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#F7F6F2',
    theme_color: '#1A1916',
    lang: 'ja',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
