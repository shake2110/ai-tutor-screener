import OpenAI from 'openai'

let openaiClient = null

export const getOpenAIClient = () => {
  if (!openaiClient) {
    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY environment variable is not set')
    }
    openaiClient = new OpenAI({
      apiKey,
    })
  }
  return openaiClient
}

export const closeOpenAIClient = () => {
  openaiClient = null
}
