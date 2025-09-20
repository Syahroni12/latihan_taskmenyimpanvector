// app/Services/EmbeddingService.ts
import OpenAI from "openai"
import Env from "@ioc:Adonis/Core/Env"

const openai = new OpenAI({
  apiKey: Env.get("OPENAI_API_KEY"),
})

export async function generateEmbedding(text: string) {
  const response = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: text,
  })
  return response.data[0].embedding
}
