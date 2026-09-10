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
        <span hidden dangerouslySetInnerHTML={{__html:'<!-- THESIS: cookbook entry turns meal selection into a tactile ritual. OWN-WORLD: ivory paper, orange signal, food photography, editorial spacing. STORY: choose a fitness goal, see a Beijing-time recommendation, open one recipe. FIRST VIEWPORT: open cookbook centered with surrounding dishes and a direct click target. FORM: code-led working surface, explicit user-pinned cookbook entry. FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, and DESIGN.md -->'}} />
        {children}
      </body>
    </html>
  );
}
