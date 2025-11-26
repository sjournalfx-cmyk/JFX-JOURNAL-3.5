'use client'

import dynamic from 'next/dynamic'

const AiInsightsPage = dynamic(() => import('@/components/AiInsightsPage'), { ssr: false })

export default function AiInsightsPageClient() {
  return <AiInsightsPage />
}
