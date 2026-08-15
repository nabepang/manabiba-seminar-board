import type { Metadata } from 'next';
import './globals.css';
import { SeminarProvider } from '@/context/SeminarContext';
import { ToastContainer } from '@/components/ui/Toast';
import { SeminarDetailModal } from '@/components/public/SeminarDetailModal';

export const metadata: Metadata = {
  title: '福祉・教育AIまなびば セミナー予定共有掲示板',
  description:
    '福祉・教育現場で働くメンバーのためのセミナー予定共有掲示板。1クリックZoom参加、Googleカレンダー連携、過去アーカイブ視聴に対応。',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-gradient-to-b from-rose-50/40 via-white to-pink-50/30 text-gray-800 antialiased flex flex-col justify-between selection:bg-rose-100 selection:text-rose-900">
        <SeminarProvider>
          <div className="flex-1 flex flex-col">
            {children}
          </div>
          <ToastContainer />
          <SeminarDetailModal />
        </SeminarProvider>
      </body>
    </html>
  );
}
