import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '饭点 · 每日推荐',
  description: '看见一道想吃的菜，打开它的家常做法与每份营养估算。',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>
        {children}
      </body>
    </html>
  );
}
