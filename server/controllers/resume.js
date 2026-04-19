import { getOpenAIClient } from '../utils/openai.js'
import { isRecoverableAPIError } from '../utils/fallbackQuestions.js'


export const parseResume = async (req, res) => {
  try {
    const { resumeText } = req.body

    if (!resumeText || typeof resumeText !== 'string') {
      return res.status(400).json({ error: 'Resume text is required' })
    }

    console.log('🔄 Parsing resume with OpenAI...')

    const client = getOpenAIClient()
    
    try {
      const response = await client.chat.completions.create({
        model: 'gpt-4o-mini',
        max_tokens: 1024,
        messages: [
          {
            role: 'user',
            content: `Extract structured information from this resume text. Return a JSON object with the following fields (use null if not found):
{
  "name": "Full name of the candidate",
  "phone": "Phone number (10 digits, digits only)",
  "college": "College/University name",
  "experience": "Years of experience as a number",
  "teachingLevel": "One of: Below 1st Class, 1 to 5 Class, 6 to 10, 11 and 12, B.Tech, BSc, BCom, Medical, JEE, or null if not found",
  "languages": "Comma-separated list of languages known (e.g., 'English, Hindi, Spanish')",
  "email": "Email address if found",
  "qualifications": "Main qualifications/certifications"
}

IMPORTANT: Return ONLY valid JSON, no markdown code blocks, no additional text.

Resume text:
${resumeText}`,
          },
        ],
      })

      console.log('✓ OpenAI response received')

      // Extract the text content from the response
      const responseText = response.choices[0].message.content || '{}'

      // Parse the JSON response
      let parsedData
      try {
        parsedData = JSON.parse(responseText)
      } catch (parseError) {
        console.error('Failed to parse OpenAI response:', responseText)
        return res.status(500).json({ error: 'Failed to parse AI response', rawResponse: responseText })
      }

      // Format phone number - ensure it's digits only
      if (parsedData.phone) {
        parsedData.phone = parsedData.phone.replace(/\D/g, '').slice(-10)
      }

      // Format experience as number
      if (parsedData.experience && typeof parsedData.experience === 'string') {
        parsedData.experience = parseInt(parsedData.experience, 10) || null
      }

      console.log('✓ Parsed resume data:', parsedData)

      res.json({
        success: true,
        data: parsedData,
        usingFallback: false,
      })
    } catch (apiError) {
      // Handle OpenAI API errors with fallback
      if (isRecoverableAPIError(apiError)) {
        console.warn(`OpenAI API error in resume parsing (${apiError.status || apiError.code}), returning fallback`)

        // Return a fallback response that indicates manual entry is needed
        // but still allows the interview to proceed
        const fallbackData = {
          name: null,
          phone: null,
          college: null,
          experience: null,
          teachingLevel: null,
          languages: 'English',
          email: null,
          qualifications: null,
        }

        return res.json({
          success: true,
          data: fallbackData,
          usingFallback: true,
          fallbackReason: `Resume parsing API temporarily unavailable (${apiError.status || apiError.code}). Please fill in details manually.`,
          message: 'Unable to parse resume. You can proceed and enter information manually.',
        })
      }

      // For non-recoverable errors, throw
      throw apiError
    }
  } catch (error) {
    console.error('Resume parsing error:', error)
    
    if (error.status === 401) {
      return res.status(401).json({ error: 'Invalid OpenAI API key' })
    }
    
    res.status(500).json({ 
      error: 'Failed to parse resume',
      message: error.message 
    })
  }
}
