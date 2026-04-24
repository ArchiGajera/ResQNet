import { NextRequest, NextResponse } from 'next/server'
import { mockVolunteers } from '@/data/mockData'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status')

  let results = [...mockVolunteers]
  if (status) results = results.filter(v => v.status === status)

  return NextResponse.json({ volunteers: results, total: results.length })
}
