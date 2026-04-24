import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

export async function POST(req: NextRequest) {
  try {
    const { description, location } = await req.json()

    if (!description) {
      return NextResponse.json({ error: 'Description required' }, { status: 400 })
    }

    const model = genAI.getGenerativeModel({
      model: process.env.NEXT_PUBLIC_GEMINI_MODEL ?? 'gemini-1.5-flash',
      generationConfig: { temperature: 0.2, maxOutputTokens: 400 },
    })

    const prompt = `Analyze this emergency and respond ONLY with JSON (no markdown):
"${description}"
Location context: ${location ?? 'Unknown'}

{
  "type": "fire|flood|earthquake|medical|accident|chemical|violence|missing|other",
  "severity": "critical|high|medium|low",
  "riskScore": 0-100,
  "immediateActions": ["step 1", "step 2", "step 3"],
  "resourcesNeeded": ["resource 1", "resource 2"],
  "estimatedCasualties": 0,
  "evacuationRequired": true/false,
  "summary": "one sentence"
}`

    const result = await model.generateContent(prompt)
    const text   = result.response.text().replace(/```json|```/g, '').trim()

    let analysis
    try {
      analysis = JSON.parse(text)
    } catch {
      analysis = {
        type: 'other', severity: 'medium', riskScore: 50,
        immediateActions: ['Call 112', 'Evacuate if unsafe', 'Stay calm'],
        resourcesNeeded: ['Emergency Response Team'],
        estimatedCasualties: 0,
        evacuationRequired: false,
        summary: 'Emergency requires immediate assessment by trained responders.',
      }
    }

    return NextResponse.json({ analysis, analyzedAt: new Date() })

  } catch (error) {
    return NextResponse.json({ error: 'Analysis failed' }, { status: 500 })
  }
}
