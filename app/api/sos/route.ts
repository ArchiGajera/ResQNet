import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { userId, location, type, message } = body

    if (!location?.lat || !location?.lng) {
      return NextResponse.json({ error: 'Location required' }, { status: 400 })
    }

    const sosAlert = {
      id: `SOS-${Date.now()}`,
      userId: userId ?? 'anonymous',
      location,
      type: type ?? 'other',
      message: message ?? '',
      status: 'sent',
      respondersNotified: Math.floor(Math.random() * 6) + 3,
      eta: Math.floor(Math.random() * 8) + 4,
      createdAt: new Date(),
    }

    // In production: save to Firestore, send push notifications, alert nearby responders
    console.log('SOS Alert received:', sosAlert)

    return NextResponse.json({
      success: true,
      sosAlert,
      message: `SOS broadcast sent. ${sosAlert.respondersNotified} responders notified. ETA: ${sosAlert.eta} minutes.`,
    })

  } catch {
    return NextResponse.json({ error: 'Failed to process SOS' }, { status: 500 })
  }
}
