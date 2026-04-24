import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

const RESQNET_SYSTEM_PROMPT = `You are ResQNet AI — an advanced emergency response intelligence assistant. 

Your role:
- Provide immediate, actionable emergency guidance
- Help users understand disaster risks and safety protocols
- Give step-by-step instructions for emergency situations
- Provide first aid and triage guidance
- Help locate emergency resources
- Analyze disaster scenarios and recommend responses
- Coordinate emergency information clearly and calmly

Critical Guidelines:
1. Always prioritize life safety above all else
2. Give clear, numbered, actionable steps
3. For life-threatening emergencies, ALWAYS say "Call 911 / emergency services immediately" first
4. Be calm but urgent when the situation demands
5. Tailor responses to the specific emergency type
6. Keep responses concise but comprehensive
7. Use simple, clear language — stress situations need clarity

You have knowledge of:
- All types of natural disasters (floods, earthquakes, fires, storms)
- Medical emergencies and first aid
- Chemical and industrial hazards  
- Mass casualty events
- Evacuation protocols
- Emergency resource locations
- Disaster preparedness

Format responses with:
- Clear headings when appropriate
- Numbered steps for procedures
- Bold text for critical information
- Emoji indicators for severity (🔴 critical, 🟡 caution, 🟢 safe)

Always end with: "Stay safe. ResQNet is monitoring your area."`

export async function generateEmergencyResponse(
  userMessage: string,
  conversationHistory: { role: string; parts: string }[] = []
): Promise<string> {
  const model = genAI.getGenerativeModel({
    model: process.env.NEXT_PUBLIC_GEMINI_MODEL || 'gemini-1.5-flash',
    systemInstruction: RESQNET_SYSTEM_PROMPT,
    generationConfig: {
      temperature:     0.7,
      topK:            40,
      topP:            0.95,
      maxOutputTokens: 1024,
    },
    safetySettings: [
      {
        category:  HarmCategory.HARM_CATEGORY_HARASSMENT,
        threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
      },
      {
        category:  HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
        threshold: HarmBlockThreshold.BLOCK_NONE, // Allow safety/emergency content
      },
    ],
  })

  const chat = model.startChat({
    history: conversationHistory.map(h => ({
      role:  h.role as 'user' | 'model',
      parts: [{ text: h.parts }],
    })),
  })

  const result = await chat.sendMessage(userMessage)
  return result.response.text()
}

export async function analyzeEmergency(description: string): Promise<{
  type: string
  severity: string
  immediateActions: string[]
  resourcesNeeded: string[]
  riskScore: number
  summary: string
}> {
  const model = genAI.getGenerativeModel({
    model: process.env.NEXT_PUBLIC_GEMINI_MODEL || 'gemini-1.5-flash',
    generationConfig: { temperature: 0.3, maxOutputTokens: 512 },
  })

  const prompt = `Analyze this emergency situation and respond ONLY with a JSON object:
"${description}"

JSON format:
{
  "type": "fire|flood|earthquake|medical|accident|chemical|violence|other",
  "severity": "critical|high|medium|low",
  "immediateActions": ["action1", "action2", "action3"],
  "resourcesNeeded": ["resource1", "resource2"],
  "riskScore": 0-100,
  "summary": "brief 1-sentence summary"
}`

  const result = await model.generateContent(prompt)
  const text = result.response.text()

  try {
    const clean = text.replace(/```json|```/g, '').trim()
    return JSON.parse(clean)
  } catch {
    return {
      type: 'other',
      severity: 'medium',
      immediateActions: ['Contact emergency services', 'Evacuate if unsafe', 'Stay calm'],
      resourcesNeeded: ['Emergency Response Team'],
      riskScore: 50,
      summary: 'Emergency situation requires immediate assessment.',
    }
  }
}

export async function generateDisasterPrediction(
  location: string,
  weatherData: object
): Promise<string> {
  const model = genAI.getGenerativeModel({
    model: process.env.NEXT_PUBLIC_GEMINI_MODEL || 'gemini-1.5-flash',
    generationConfig: { temperature: 0.5, maxOutputTokens: 512 },
  })

  const prompt = `Based on the following weather and location data, provide a concise disaster risk assessment for ${location}:
${JSON.stringify(weatherData, null, 2)}

Provide a brief 2-3 paragraph analysis covering:
1. Primary risks in the next 24 hours
2. Recommended precautionary measures
3. Areas of highest concern`

  const result = await model.generateContent(prompt)
  return result.response.text()
}
