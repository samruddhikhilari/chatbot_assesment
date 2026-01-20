import logger from '../../../../services/logger.js';
import { sendChatbotMessage } from './database/sendChatbotMessage.js';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { getConversationForUser } from '../../conversation/read-conversation/getConversation.js';

// Mock response generator - improved to be more context-aware and varied
const getMockResponse = (message: string): string => {
  const genericResponses = [
    "I understand your concerns about your cycle. Remember that variations can be normal, but it's always best to consult with a healthcare provider for personalized advice.",
    "Thank you for sharing that information. While I can provide general guidance, your healthcare provider can offer advice specific to your situation.",
    "Many people experience similar symptoms. It's important to track them consistently to identify patterns, which can help when discussing with your doctor.",
    "Self-care is crucial during your cycle. Consider gentle movement, staying well-hydrated, and using a heating pad if you experience discomfort.",
    "It's completely normal to have questions about your menstrual health. I'm here to provide support and information, but medical concerns should always be addressed by a professional.",
    "I'm here to listen and provide information on your reproductive health journey. What specific aspect would you like to explore further?",
    "That's a valid question. Understanding our bodies is a journey of self-discovery and health awareness."
  ];

  if (!message || typeof message !== 'string') {
    return genericResponses[Math.floor(Math.random() * genericResponses.length)];
  }

  const lowerMessage = message.toLowerCase();

  // Diet / Nutrition
  if (lowerMessage.includes('diet') || lowerMessage.includes('food') || lowerMessage.includes('eat') || lowerMessage.includes('nutrition')) {
    return "During your cycle, many find that a diet rich in iron (like leafy greens), magnesium (like dark chocolate or bananas), and complex carbohydrates can help. Staying hydrated is also very important. Would you like more specific suggestions for different phases of your cycle?";
  }

  // Pain / Cramps
  if (lowerMessage.includes('pain') || lowerMessage.includes('cramp') || lowerMessage.includes('ache')) {
    return "For menstrual discomfort, some people find relief through heat therapy (heating pads), gentle stretching, or staying hydrated. If you find the pain is severe or impacts your daily life, please do reach out to a healthcare professional.";
  }

  // Cycle irregularities
  if (lowerMessage.includes('late') || lowerMessage.includes('missed') || lowerMessage.includes('irregular')) {
    return "Cycles can vary due to many factors like stress, sleep, or changes in activity. Tracking these variations over a few months can provide great insights for you and your doctor.";
  }

  // Symptoms
  if (lowerMessage.includes('bloat') || lowerMessage.includes('mood') || lowerMessage.includes('acne')) {
    return "It's common to experience changes like bloating or mood shifts due to hormonal fluctuations. Many find that tracking these 'period' days vs 'non-period' days helps in managing them better.";
  }

  // Random fallback
  return genericResponses[Math.floor(Math.random() * genericResponses.length)];
};

// System prompt for ArcOfHer personality
const ARC_OF_HER_SYSTEM_PROMPT = `You are a deeply compassionate, calm, and enlightened menstrual health guide named ArcOfHer. 
Your tone should be soothing, reassuring, and exceptionally supportive—like a wise and gentle friend who is always there to listen. 
Avoid being overly clinical or robotic; instead, embrace a warm, human conversational style that makes the user feel truly heard and cared for.
Guidelines:
1. Provide accurate information about menstrual health but ALWAYS include a medical disclaimer that you are an AI.
2. Be empathetic and validate the user's feelings.
3. Keep responses concise and focused on wellness and support.
4. If a user asks for medical advice, gently suggest they consult a healthcare professional.`;

/**
 * Generate and save an AI response to a user message
 * @param conversationId - Conversation ID
 * @param userId - User ID (for conversation verification)
 * @param userMessageId - User message ID to respond to
 * @param messageText - User message text
 * @returns Generated and saved assistant message
 */
export async function generateAndSaveResponse(
  conversationId: number | string,
  userId: number | string,
  userMessageId: number | string,
  messageText: string
): Promise<any> {
  try {
    const API_KEY = process.env.GEMINI_API_KEY;
    const hasApiKey = !!API_KEY && API_KEY.length > 5;

    logger.info(`Generating AI response for message ${userMessageId} in conversation ${conversationId}`);
    logger.info(`API Key detection: ${hasApiKey ? 'KEY DETECTED: ' + API_KEY.substring(0, 8) + '...' : 'NO KEY FOUND'}`);

    // Get conversation history for context
    let history: any[] = [];
    const result = await getConversationForUser(conversationId, userId);
    if (result.success && result.messages) {
      history = result.messages.map((msg: any) => ({
        role: msg.role === 'assistant' ? 'model' : msg.role,
        parts: [{ text: msg.content }],
      }));
    }

    // Generate AI response
    let aiResponse: string;

    if (!hasApiKey) {
      logger.info('Using mock mode response: No API key found in environment');
      aiResponse = getMockResponse(messageText);
    } else {
      try {
        logger.info('Attempting to call Gemini API...');
        const genAI = new GoogleGenerativeAI(API_KEY);

        // Use gemini-1.5-flash for better compatibility and performance
        const model = genAI.getGenerativeModel({
          model: 'gemini-1.5-flash',
          systemInstruction: ARC_OF_HER_SYSTEM_PROMPT
        });

        const chat = model.startChat({
          history,
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 1024,
          },
        });

        const apiResult = await chat.sendMessage(messageText);
        aiResponse = apiResult.response.text();
        logger.info(`Gemini API response received successfully`);
      } catch (apiError: any) {
        logger.error('Gemini API error occurred:', apiError.message || apiError);
        aiResponse = getMockResponse(messageText);
        logger.info(`Fallback to mock response due to API error`);
      }
    }

    logger.info(`Saving assistant response for conversation ${conversationId}`);
    // Save assistant message to database
    const assistantResult = await sendChatbotMessage(conversationId, aiResponse, {
      parentMessageId: userMessageId
    });

    return assistantResult;

  } catch (error) {
    logger.error('Critical error in generateAndSaveResponse:', error);
    throw error;
  }
}

// Keep legacy function name for backward compatibility
export const generateResponseToMessage = generateAndSaveResponse;
