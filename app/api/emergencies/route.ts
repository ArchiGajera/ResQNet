import { NextRequest, NextResponse } from 'next/server'
import { mockEmergencies } from '@/data/mockData'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status')
  const limit  = parseInt(searchParams.get('limit') ?? '20')

  let results = [...mockEmergencies]
  if (status) results = results.filter(e => e.status === status)
  results = results.slice(0, limit)

  return NextResponse.json({ emergencies: results, total: results.length })
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const newEmergency = {
      id: `E${Date.now()}`,
      ...body,
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date(),
      respondersAssigned: [],
    }
    return NextResponse.json({ emergency: newEmergency, success: true }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }
}
