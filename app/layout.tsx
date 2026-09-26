import type { Metadata } from 'next';
import { VisitTracker } from '@/components/VisitTracker';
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
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="preload" href="/images/entrance-dishes.webp" as="image" type="image/webp" fetchPriority="high" />
        <link rel="preload" href="/images/entrance-cloth.webp" as="image" type="image/webp" fetchPriority="high" />
      </head>
      <body>
        <VisitTracker />
        <span hidden dangerouslySetInnerHTML={{__html:'<!-- THESIS: a realistic hardcover cookbook, not a paper-diorama collage. OWN-WORLD: olive linen binding, rounded spine, cream page edges, warm directional light and photographic meals. STORY: hover opens the heavy cover and slowly turns three flexible leaves; each settled spread pairs one recipe with its photo; click enters immediately. FIRST VIEWPORT: oblique physical 3D volume on a healthy sage studio stage, six contained meal photos outside its silhouette, direct entry always visible. FORM: user-pinned realistic 3D book overrides prior pop-up direction; code-led WebGL, no new page comp. FINISH: inspect page sequence and desktop/mobile, independent finish review, update design records. -->'}} />
        {children}
      </body>
    </html>
  );
}
