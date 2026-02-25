import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '건강 가성비 파인더 | AI 기반 건기식 가성비 큐레이션',
  description: '성분 함량 대비 가격을 AI가 분석하여 가장 가성비 좋은 건강기능식품을 추천합니다.',
  keywords: ['건강기능식품', '가성비', '영양제 비교', '비타민', '오메가3'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko">
      <body className="antialiased bg-gray-50 text-gray-900 min-h-screen">
        {children}
      </body>
    </html>
  )
}
