import { z } from 'zod/v4'
import { getDb } from '../db'
import { piRoutingEvents } from '../routes/(authenticated)/pi/pi.table'
import { modelRequest } from '../model-service'
import { workflowDocuments } from './workflows.generated'
import { retrieveGuidance } from './retrieve'

export const questionSchema = z.object({ question: z.string().trim().min(1).max(2000) }).strict()
const intentSchema = z.object({
  status: z.enum(['routed', 'uncertain', 'out-of-scope']),
  intent: z.enum(['rooms', 'schedules', 'finances', 'guidance', 'out-of-scope']).nullable(),
  confidence: z.number().min(0).max(1),
  margin: z.number().min(0).max(1),
  modelVersion: z.string().min(1),
})

export const questionContextSchema = z.object({
  eventId: z.string(),
  status: z.enum(['routed', 'uncertain', 'out-of-scope', 'unavailable']),
  prediction: intentSchema.optional(),
  message: z.string().optional(),
  document: z.object({ id: z.string(), version: z.string(), content: z.string() }).optional(),
  retrieval: z.object({
    status: z.string(),
    passages: z.array(z.object({
      documentId: z.string(), title: z.string(), section: z.string(), version: z.string(),
      passageId: z.string(), text: z.string(), score: z.number(), retrievalScore: z.number(),
    })),
  }).optional(),
})

async function routeQuestion(question: string) {
  const input = questionSchema.parse({ question })
  let prediction: z.output<typeof intentSchema>
  try {
    prediction = intentSchema.parse(await modelRequest('/intent/classify', input))
  } catch {
    return { status: 'unavailable', message: 'Konteks panduan belum tersedia. Anda tetap bisa membaca data aplikasi yang relevan.' }
  }
  if (prediction.status === 'uncertain')
    return { status: 'uncertain', prediction, message: 'Model belum memilih panduan. Gunakan konteks percakapan dan data aplikasi jika maksudnya jelas.' }
  if (prediction.status === 'out-of-scope')
    return { status: 'out-of-scope', prediction, message: 'Model tidak menemukan panduan yang cocok. Periksa apakah percakapan memberi konteks tentang operasional kos.' }
  const area = prediction.intent
  if (!area || area === 'out-of-scope') return { status: 'unavailable', message: 'Hasil perutean tidak valid.' }
  const document = workflowDocuments[area]
  const retrieval = await retrieveGuidance(input.question, area)
  return { status: 'routed', prediction, document, retrieval }
}

export async function getQuestionContext(question: string, ownerId: string) {
  const result = await routeQuestion(question)
  const event = (await getDb().insert(piRoutingEvents).values({ ownerId, question, result }).returning({ id: piRoutingEvents.id }))[0]
  return { ...result, eventId: event.id }
}
