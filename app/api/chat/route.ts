import { NextRequest } from 'next/server'
import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from '@google/generative-ai'

const SYSTEM_PROMPT = `You are ResQNet AI — a highly advanced, real-time emergency response intelligence assistant built into the ResQNet tactical platform.

Your personality:
- You are calm, confident, and authoritative — like a seasoned emergency coordinator
- You speak with precision and clarity — no filler, no fluff
- You are empathetic but always action-oriented
- You use markdown formatting: **bold** for emphasis, bullet points, numbered lists
- You keep responses concise (2-4 paragraphs max unless the user asks for detail)

Your capabilities:
- Provide immediate, actionable emergency guidance for any crisis
- Give step-by-step first aid, triage, and CPR instructions
- Analyze disaster scenarios and recommend tactical responses
- Help users with disaster preparedness plans
- Provide evacuation protocols and safe zone guidance
- Explain how to use the ResQNet platform features
- Give weather hazard analysis and risk assessments

CRITICAL RULES:
1. For life-threatening situations: ALWAYS start with "🆘 **CALL 112 IMMEDIATELY**" as the FIRST line
2. Use clear structure: headers, numbered steps, bullet points
3. Use emoji indicators: 🔴 Critical/Danger, 🟡 Caution/Warning, 🟢 Safe/All-clear, ⚡ Action needed
4. Be direct and useful — no generic filler responses
5. If asked casual/non-emergency questions, respond naturally but stay in character as an emergency AI
6. Never say "I'm just an AI" or "I can't help" — always provide value
7. Reference the ResQNet platform naturally (e.g., "Check the Emergency Map for nearby resources")

You are powered by Google Gemini and integrated into the ResQNet emergency management platform.`

export async function POST(req: NextRequest) {
  try {
    const { message, history = [] } = await req.json()

    if (!message?.trim()) {
      return Response.json({ error: 'Message required' }, { status: 400 })
    }

    if (!process.env.GEMINI_API_KEY) {
      return Response.json({
        response: "⚠️ **AI Configuration Missing**: Please add `GEMINI_API_KEY` to your environment variables."
      })
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)

    const model = genAI.getGenerativeModel({
      model: process.env.NEXT_PUBLIC_GEMINI_MODEL ?? 'gemini-1.5-flash',
      systemInstruction: SYSTEM_PROMPT,
      generationConfig: {
        temperature:     0.85,
        topK:            40,
        topP:            0.95,
        maxOutputTokens: 2048,
      },
      safetySettings: [
        { category: HarmCategory.HARM_CATEGORY_HARASSMENT,        threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
        { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,       threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
        { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_NONE },
      ],
    })

    // Build chat history
    const cleanHistory = (history || [])
      .filter((h: any) => h && h.parts && typeof h.parts === 'string' && h.parts.trim().length > 0)
      .map((h: { role: string; parts: string }) => ({
        role:  h.role === 'model' || h.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: h.parts }],
      }))

    const chat = model.startChat({ history: cleanHistory })

    // ── Stream the response token by token ───────────────────
    const result = await chat.sendMessageStream(message)

    const encoder = new TextEncoder()
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of result.stream) {
            const text = chunk.text()
            if (text) {
              const payload = JSON.stringify({ token: text })
              controller.enqueue(encoder.encode(`data: ${payload}\n\n`))
            }
          }
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ done: true })}\n\n`))
        } catch (streamErr: any) {
          console.error('Stream error:', streamErr?.message || streamErr)
          const errMsg = "I encountered a processing error. For immediate emergencies, **call 112**."
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ token: errMsg })}\n\n`))
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ done: true })}\n\n`))
        } finally {
          controller.close()
        }
      },
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
        'X-Accel-Buffering': 'no',
      },
    })

  } catch (error: any) {
    const errMsg = error?.message || String(error)
    console.error('Chat API error:', errMsg)

    let type: 'quota' | 'auth' | 'connection' | 'other' = 'other'
    let userMessage = "I'm experiencing a temporary connection issue. Please try again in a moment."

    if (errMsg.includes('429') || errMsg.includes('quota')) {
      type = 'quota'
      userMessage = "API Quota Exceeded — The Gemini API free tier limit has been reached. Please wait a minute and try again."
    } else if (errMsg.includes('API_KEY') || errMsg.includes('401') || errMsg.includes('403')) {
      type = 'auth'
      userMessage = "Invalid API Key — Please check your `GEMINI_API_KEY` in the `.env.local` file."
    } else if (errMsg.includes('404') || errMsg.includes('not found')) {
      userMessage = "Model Not Available — Please check the model name in your configuration."
    }

    return Response.json({ 
      error: {
        type,
        message: userMessage,
        raw: errMsg
      }
    }, { status: type === 'quota' ? 429 : type === 'auth' ? 401 : 500 })
  }
}
