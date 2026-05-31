// ============================================================
// Gemini AI Service — Hotel PMS
// Usage: import { askGemini, getPriceSuggestion } from '@/services/gemini'
// ============================================================
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY
// alert("Gemini Key: " + GEMINI_API_KEY)
// console.log("Gemini API Key:", GEMINI_API_KEY)
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent'
/**
 * Core function — send any prompt to Gemini
 */

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// export async function askGemini(prompt: string, maxRetries = 3): Promise<string> {
//   console.log("Gemini API Key Exists:", !!GEMINI_API_KEY)

//   if (!GEMINI_API_KEY || GEMINI_API_KEY.includes('PASTE')) {
//     throw new Error('⚠️ Gemini API key not configured. Add VITE_GEMINI_API_KEY to apps/web/.env');
//   }

//   let attempt = 0;
//   while (attempt < maxRetries) {
//     try {
//       const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           contents: [{ parts: [{ text: prompt }] }],
//         }),
//       })

//       console.log(`Gemini Response Status (Attempt ${attempt + 1}):`, response.status)

//       // 7. Log remaining quota if the API provides it in headers
//       const quotaRequests = response.headers.get('x-ratelimit-remaining-requests');
//       const quotaTokens = response.headers.get('x-ratelimit-remaining-tokens');
//       if (quotaRequests || quotaTokens) {
//         console.log(`Gemini Quota Remaining -> Requests: ${quotaRequests || 'N/A'}, Tokens: ${quotaTokens || 'N/A'}`);
//       }

//       const data = await response.json()

//       // 1, 2, 6. If status isn't 200, handle it and format the error
//       if (!response.ok) {
//         let reason = 'Unknown API Error';
//         if (response.status === 429) reason = 'Rate limit exceeded / Quota exhausted (429)';
//         else if (response.status === 403) reason = 'Forbidden (403) - API Key invalid or restricted';
//         else if (response.status === 400) reason = 'Bad Request (400) - Invalid prompt format';

//         // 4. Extract full error object
//         const errorDetails = data.error ? JSON.stringify(data.error, null, 2) : JSON.stringify(data);

//         // 5. Exponential Backoff for 429
//         if (response.status === 429 && attempt < maxRetries - 1) {
//           const delay = Math.pow(2, attempt) * 1000 + (Math.random() * 500); // jitter
//           console.warn(`[429 Too Many Requests] Retrying in ${Math.round(delay)}ms...`);
//           await wait(delay);
//           attempt++;
//           continue;
//         }

//         // Throw detailed error if retries exhausted or not a 429
//         throw new Error(`[Status ${response.status}] ${reason}\n\nAPI Response:\n${errorDetails}`);
//       }

//       console.log("Gemini Full Response:", data)
//       return data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response'

//     } catch (err: any) {
//       if (err.message.includes('[Status')) {
//         throw err; // Re-throw the API error we just constructed
//       }

//       if (attempt < maxRetries - 1) {
//         const delay = Math.pow(2, attempt) * 1000 + (Math.random() * 500);
//         console.warn(`Network/Parse error. Retrying in ${Math.round(delay)}ms...`);
//         await wait(delay);
//         attempt++;
//         continue;
//       }
//       throw new Error(`Failed to reach Gemini API: ${err.message}`);
//     }
//   }

//   throw new Error('Max retries reached for Gemini API');
// }


export async function askGemini(prompt: string): Promise<string> {
  if (!GEMINI_API_KEY || GEMINI_API_KEY.includes('PASTE')) {
    return '⚠️ Gemini API key not configured. Add VITE_GEMINI_API_KEY to apps/web/.env'
  }
  const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
    }),
  })
  if (!response.ok) {
    throw new Error(`Gemini API error: ${response.status}`)
  }
  const data = await response.json()
  return data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response'
}


// ============================================================
// HOTEL PMS — AI FEATURE FUNCTIONS
// ============================================================
/**
 * 1. Dynamic Price Recommendation (USA/Canada properties)
 */
export async function getPriceSuggestion(params: {
  roomType: string
  date: string
  currentOccupancy: number
  daysInAdvance: number
  currentPrice: number
  currency: string
}): Promise<string> {
  const prompt = `
You are a hotel revenue management AI.
Room Type: ${params.roomType}
Date: ${params.date}
Current Occupancy: ${params.currentOccupancy}%
Days in Advance: ${params.daysInAdvance}
Current Price: ${params.currency}${params.currentPrice}
Suggest an optimal room price for this date. Reply ONLY with a JSON like:
{"suggestedPrice": 220, "reason": "High demand weekend", "confidence": "HIGH"}
`
  return askGemini(prompt)
}
/**
 * 2. Guest Sentiment Analysis
 */
export async function analyzeGuestSentiment(reviewText: string): Promise<string> {
  const prompt = `
Analyze this hotel guest review and return a JSON with sentiment analysis:
Review: "${reviewText}"
Reply ONLY with JSON: {"sentiment": "POSITIVE|NEUTRAL|NEGATIVE", "score": 0-100, "keyIssues": [], "highlights": []}
`
  return askGemini(prompt)
}
/**
 * 3. Upsell Recommendation
 */
export async function getUpsellRecommendation(params: {
  guestName: string
  currentRoom: string
  nights: number
  guestType: string
  loyaltyPoints: number
}): Promise<string> {
  const prompt = `
Hotel upsell AI. Suggest an upgrade/upsell for this guest:
Guest: ${params.guestName} (${params.guestType})
Current Room: ${params.currentRoom}
Stay: ${params.nights} nights
Loyalty Points: ${params.loyaltyPoints}
Reply with JSON: {"upsellOffer": "...", "reason": "...", "estimatedRevenue": 0}
`
  return askGemini(prompt)
}
/**
 * 4. Occupancy Forecast
 */
export async function forecastOccupancy(params: {
  hotelName: string
  historicalOccupancy: number[]
  month: string
  country: string
}): Promise<string> {
  const prompt = `
Hotel occupancy forecasting AI.
Hotel: ${params.hotelName} (${params.country})
Historical Occupancy (last 6 months): ${params.historicalOccupancy.join('%, ')}%
Forecasting for: ${params.month}
Reply with JSON: {"forecastedOccupancy": 0, "confidence": "HIGH|MEDIUM|LOW", "factors": []}
`
  return askGemini(prompt)
}
/**
 * 5. AI Chatbot for Front Desk
 */
export async function frontDeskChatbot(message: string, context: {
  propertyName: string
  checkInDate?: string
  guestName?: string
}): Promise<string> {
  const prompt = `
You are a helpful hotel front desk AI assistant for ${context.propertyName}.
${context.guestName ? `Guest: ${context.guestName}` : ''}
${context.checkInDate ? `Check-in: ${context.checkInDate}` : ''}
Guest/Staff message: "${message}"
Reply helpfully in 1-3 sentences, like a professional hotel staff member.
`
  return askGemini(prompt)
}
/**
 * 6. Cancellation Risk Prediction
 */
export async function predictCancellationRisk(params: {
  bookingSource: string
  daysUntilCheckIn: number
  isRefundable: boolean
  guestType: string
  totalAmount: number
}): Promise<string> {
  const prompt = `
Hotel cancellation risk AI.
Booking Source: ${params.bookingSource}
Days Until Check-in: ${params.daysUntilCheckIn}
Is Refundable: ${params.isRefundable}
Guest Type: ${params.guestType}
Total Amount: ${params.totalAmount}
Predict cancellation risk. Reply with JSON: {"riskLevel": "LOW|MEDIUM|HIGH", "probability": 0-100, "recommendation": "..."}
`
  return askGemini(prompt)
}
