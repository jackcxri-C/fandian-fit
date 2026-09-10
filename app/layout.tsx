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
        <span hidden dangerouslySetInnerHTML={{__html:'<!-- THESIS: a paper-engineered recipe book grows a small edible garden from its pages. OWN-WORLD: fresh sage backdrop, cream linen cover, warm ivory paper, herb cutouts, photographic meals and persimmon orange. STORY: hover opens a hinged book; two slow sheets turn before layered paper scenery stands up; click enters immediately. FIRST VIEWPORT: central oblique pop-up book with photographic dishes orbiting outside its protected silhouette, direct entry always available. FORM: code-led WebGL; user-pinned pop-up reference overrides direction seed 7217e8a7; only entrance changes. FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, and DESIGN.md -->'}} />
        {children}
      </body>
    </html>
  );
}
