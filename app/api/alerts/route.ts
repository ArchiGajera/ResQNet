import { NextRequest, NextResponse } from 'next/server'
import { mockAlerts } from '@/data/mockData'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const active = searchParams.get('active')

  let results = [...mockAlerts]
  if (active === 'true') results = results.filter(a => a.isActive)

  return NextResponse.json({ alerts: results, total: results.length })
}
