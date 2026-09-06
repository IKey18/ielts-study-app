import type { Metadata } from 'next';
import { Inter, IBM_Plex_Sans_JP, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { SessionProvider } from 'next-auth/react';
import { SyncProvider } from '@/components/sync/SyncProvider';
import { AppShell } from '@/components/layout/AppShell';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const ibmPlexSansJP = IBM_Plex_Sans_JP({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-ibm-jp',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-jb-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'IELTS Study',
  description: '4技能統合IELTS学習アプリ',
};

/**
 * Applies the stored (or OS-preferred) theme before first paint, so a dark-mode
 * user never sees a flash of the light palette while React hydrates.
 * Must stay in sync with the key and precedence used by `useDarkMode`.
 */
const NO_FLASH_THEME =
  "(function(){try{" +
  "var t=localStorage.getItem('theme');" +
  "var p=window.matchMedia('(prefers-color-scheme:dark)').matches;" +
  "if(t==='dark'||(t!=='light'&&p))document.documentElement.classList.add('dark');" +
  "}catch(e){}})();";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="ja"
      className={`${inter.variable} ${ibmPlexSansJP.variable} ${jetbrainsMono.variable} h-full`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: NO_FLASH_THEME }} />
      </head>
      <body className="h-full bg-bg text-ink antialiased">
        <SessionProvider>
          <SyncProvider>
            <AppShell>{children}</AppShell>
          </SyncProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
