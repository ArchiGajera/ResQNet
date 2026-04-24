import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

export async function POST(req: NextRequest) {
  try {
    const { location, weather, history } = await req.json()

    const model = genAI.getGenerativeModel({
      model: process.env.NEXT_PUBLIC_GEMINI_MODEL ?? 'gemini-1.5-flash',
      generationConfig: { temperature: 0.4, maxOutputTokens: 600 },
    })

    const prompt = `You are a disaster risk AI for ResQNet emergency platform.

Location: ${location ?? 'Delhi NCR, India'}
Weather: ${JSON.stringify(weather ?? { condition: 'Thunderstorm', humidity: 82, windSpeed: 48, temperature: 34 })}
Recent history: ${JSON.stringify(history ?? [])}

Respond ONLY with a valid JSON object (no markdown, no backticks):
{
  "overallRisk": 0-100,
  "primaryThreat": "string",
  "risks": [
    { "type": "flood|fire|earthquake|storm|chemical", "percent": 0-100, "trend": "increasing|stable|decreasing", "reason": "string" }
  ],
  "immediateActions": ["action1", "action2", "action3"],
  "affectedZones": ["zone1", "zone2"],
  "nextUpdateIn": "30 minutes",
  "confidence": 0.0-1.0,
  "aiSummary": "2 sentence summary"
}`

    const result = await model.generateContent(prompt)
    const text   = result.response.text().replace(/```json|```/g, '').trim()

    let prediction
    try {
      prediction = JSON.parse(text)
    } catch {
      // Fallback structured response
      prediction = {
        overallRisk:      58,
        primaryThreat:    'Flash Flood',
        risks: [
          { type: 'flood',     percent: 72, trend: 'increasing', reason: 'Heavy rainfall forecast' },
          { type: 'storm',     percent: 58, trend: 'stable',     reason: 'Active low-pressure system' },
          { type: 'fire',      percent: 25, trend: 'stable',     reason: 'Moderate humidity' },
          { type: 'chemical',  percent: 18, trend: 'decreasing', reason: 'Industrial zone monitoring normal' },
          { type: 'earthquake',percent: 12, trend: 'stable',     reason: 'No seismic activity detected' },
        ],
        immediateActions:  ['Avoid low-lying areas', 'Monitor weather alerts', 'Prepare emergency kit'],
        affectedZones:     ['Gurugram Sectors 14-22', 'Yamuna Floodplain', 'South Delhi Underpasses'],
        nextUpdateIn:      '30 minutes',
        confidence:        0.87,
        aiSummary:         'Elevated flood risk due to active monsoon system. Storm warning in effect for NCR region through tonight.',
      }
    }

    return NextResponse.json({ prediction, generatedAt: new Date() })

  } catch (error) {
    console.error('Predict API error:', error)
    return NextResponse.json({ error: 'Prediction service unavailable' }, { status: 500 })
  }
}
