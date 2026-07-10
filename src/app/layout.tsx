import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Hot Monitor · 热度星座',
  description: '多平台热点聚合监控 · AI 驱动的热度星座可视化',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600;700&family=Fira+Sans:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-space-900 text-white antialiased">{children}</body>
    </html>
  );
}
