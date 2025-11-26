'use client'

import dynamic from 'next/dynamic'

const LogTradeFormPage = dynamic(() => import('@/components/LogTradeFormPage'), { ssr: false })

export default function LogTradePageClient() {
  return <LogTradeFormPage />
}
