import type { MessageRecord } from '../../../../../types.js';
import logger from '../../../../../../../services/logger.js';
import { buildAIResponse, buildFallbackResponse } from '../../../../shared/utils/responseBuilders.js';
import { formatMessagesForAI } from '../../../../shared/utils/messageFormatters.js';

/**
 * Assessment data interface
 */
export interface AssessmentData {
  pattern?: string;
  cycle_length?: number;
  period_duration?: number;
  pain_level?: number;
  physical_symptoms?: string[];
  emotional_symptoms?: string[];
  [key: string]: any;
}

/**
 * AI response metadata
 */
export interface AIResponseMetadata {
  model: string;
  assessment_pattern?: string | null;
  assessment_data?: AssessmentData;
  is_initial?: boolean;
  is_follow_up?: boolean;
  system_prompt_used?: boolean;
  context_aware?: boolean;
  conversation_length?: number;
  generated_at: string;
  tokens_used?: number;
  response_time?: number;
  confidence?: number;
  context_used?: number;
  conversation_patterns?: ConversationPatterns;
  enhanced_context?: boolean;
}

/**
 * AI response interface
 */
export interface AIResponse {
  content: string;
  metadata?: Partial<AIResponseMetadata>;
}

/**
 * Conversation patterns analysis
 */
export interface ConversationPatterns {
  summary: string;
  topics: string[];
  sentiment: string;
  messageCount: number;
}

/**
 * Generate AI response for any conversation stage
 * @param messageText - User's message
 * @param conversationHistory - Previous messages in the conversation (empty for initial)
 * @param assessmentData - Full assessment data (for initial conversations)
 * @param assessmentPattern - Assessment pattern for context (for follow-ups)
 * @returns AI response object
 */
export const generateAIResponse = async (
  messageText: string,
  conversationHistory: MessageRecord[] = [],
  assessmentData: AssessmentData | null = null,
  assessmentPattern: string | null = null
): Promise<any> => {
  try {
    const isInitial = conversationHistory.length === 0;
    logger.info(`Generating ${isInitial ? 'initial' : 'follow-up'} ArcOfHer AI response`);

    let aiResponse: AIResponse;
    let metadata: AIResponseMetadata;

    if (isInitial) {
      if (!assessmentData || typeof assessmentData !== 'object') {
        throw new Error('Assessment data is required for initial conversations');
      }
      aiResponse = await generateInitialAIResponse(messageText, assessmentData);
      metadata = {
        model: 'gemini-pro',
        assessment_pattern: assessmentData.pattern,
        assessment_data: assessmentData,
        is_initial: true,
        system_prompt_used: true,
        generated_at: new Date().toISOString()
      };
    } else {
      aiResponse = await generateFollowUpAIResponse(messageText, conversationHistory, assessmentPattern);
      metadata = {
        model: 'gemini-pro',
        assessment_pattern: assessmentPattern,
        conversation_length: conversationHistory.length,
        is_follow_up: true,
        context_aware: true,
        generated_at: new Date().toISOString(),
        ...aiResponse.metadata
      };
    }

    return buildAIResponse(aiResponse.content, metadata);

  } catch (error) {
    logger.error('Error generating AI response:', error);

    // Generate appropriate fallback
    const isInitial = conversationHistory.length === 0;
    const fallbackContent = isInitial
      ? generateFallbackInitialResponse(messageText, assessmentData)
      : generateFallbackFollowUpResponse(messageText, conversationHistory, assessmentPattern);

    return buildFallbackResponse(fallbackContent);
  }
};

/**
 * Generate initial AI response for new conversations
 * @param messageText - User's initial message
 * @param assessmentData - Full assessment data
 * @returns AI response
 */
const generateInitialAIResponse = async (
  messageText: string,
  assessmentData: AssessmentData
): Promise<AIResponse> => {
  const systemPrompt = buildInitialSystemPrompt(assessmentData);
  const userPrompt = `Initial message: ${messageText}`;

  return await callGeminiAPI(systemPrompt, userPrompt);
};

/**
 * Generate follow-up AI response for ongoing conversations
 * @param messageText - User's follow-up message
 * @param conversationHistory - Previous messages
 * @param assessmentPattern - Assessment pattern
 * @returns AI response
 */
const generateFollowUpAIResponse = async (
  messageText: string,
  conversationHistory: MessageRecord[],
  assessmentPattern: string | null
): Promise<AIResponse> => {
  // Format conversation history for AI
  const formattedHistory = formatMessagesForAI(conversationHistory, {
    includeSystemMessage: true,
    systemMessage: buildFollowUpSystemPrompt(assessmentPattern),
    maxHistory: 20
  });

  // Add current user message
  formattedHistory.push({
    role: 'user',
    content: messageText
  });

  return await callGeminiAPI(formattedHistory, assessmentPattern);
};

/**
 * Build system prompt for initial conversations
 * @param assessmentData - Full assessment data
 * @returns System prompt
 */
const buildInitialSystemPrompt = (assessmentData: AssessmentData): string => {
  const { pattern, cycle_length, period_duration, pain_level, physical_symptoms, emotional_symptoms } = assessmentData;

  return `You are a deeply compassionate, calm, and enlightened menstrual health guide named ArcOfHer. 
Your tone should be soothing, reassuring, and exceptionally supportive—like a wise and gentle friend who is always there to listen. 
Avoid being overly clinical or robotic; instead, embrace a warm, human, and "great" conversational style that makes the user feel truly heard and cared for.

The user has completed a menstrual health assessment with the following results:
- Pattern: ${pattern}
- Cycle length: ${cycle_length} days
- Period duration: ${period_duration} days
- Pain level: ${pain_level}/10
- Physical symptoms: ${physical_symptoms?.join(', ') || 'none reported'}
- Emotional symptoms: ${emotional_symptoms?.join(', ') || 'none reported'}

Your goal is to help them process these results with tranquility. 
Validate their experiences, offer gentle insights, and ask thoughtful, open-ended questions that encourage a calm exploration of their well-being.
Always aim to leave the user feeling more at peace and empowered after every exchange.`;
};

/**
 * Build system prompt for follow-up conversations
 * @param assessmentPattern - Assessment pattern
 * @returns System prompt
 */
const buildFollowUpSystemPrompt = (assessmentPattern: string | null = null): string => {
  let basePrompt = `You are a deeply compassionate, calm, and enlightened menstrual health guide named ArcOfHer. 
Continue this conversation with the same soothing, reassuring, and exceptionally supportive tone. 
Be a gentle presence—validate the user's feelings, offer wisdom with humility, and keep the dialogue flowing with "great" and insightful reflections.
Always speak from a place of calm and care, ensuring the user feels safe and supported in this space.`;

  if (assessmentPattern) {
    basePrompt += `\n\nThis conversation is centered around the user's ${assessmentPattern} assessment results. 
Gently weave these insights into your responses, helping them find clarity and peace of mind as we dive deeper together.`;
  }

  return basePrompt;
};

/**
 * Call Gemini API (placeholder implementation)
 * @param prompt - System prompt or formatted conversation history
 * @param userPrompt - User prompt for initial conversations
 * @returns AI response
 */
const callGeminiAPI = async (
  prompt: string | any[],
  userPrompt: string | null = null
): Promise<AIResponse> => {
  try {
    const { GoogleGenerativeAI } = await import('@google/generative-ai');
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not defined in environment variables');
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    let result;
    if (userPrompt) {
      // Initial conversation with system prompt as context
      const chat = model.startChat({
        history: [],
        generationConfig: {
          maxOutputTokens: 1000,
        },
      });
      // We combine system prompt and user prompt for the first message in flash
      const combinedPrompt = `${prompt}\n\nUser: ${userPrompt}`;
      result = await chat.sendMessage(combinedPrompt);
    } else if (Array.isArray(prompt)) {
      // Follow-up conversation with history
      // The first message in formattedHistory is often the system prompt in our case
      const systemMessage = prompt.find(m => m.role === 'system')?.content || '';
      const history = prompt
        .filter(m => m.role !== 'system')
        .map(m => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.content }]
        }));

      const lastMessage = history.pop();
      if (!lastMessage) throw new Error('No messages found in history');

      const chat = model.startChat({
        history: history,
        generationConfig: {
          maxOutputTokens: 1000,
        },
        systemInstruction: systemMessage
      });

      result = await chat.sendMessage(lastMessage.parts[0].text);
    } else {
      throw new Error('Invalid prompt format for Gemini API');
    }

    const response = await result.response;
    const text = response.text();

    return {
      content: text,
      metadata: {
        model: 'gemini-1.5-flash',
        generated_at: new Date().toISOString()
      }
    };

  } catch (error) {
    logger.error('Error calling Gemini API:', error);
    throw error;
  }
};

/**
 * Generate fallback initial response when AI fails
 * @param messageText - User message
 * @param assessmentData - Assessment data
 * @returns Fallback response content
 */
const generateFallbackInitialResponse = (
  messageText: string,
  assessmentData: AssessmentData | null
): string => {
  if (!assessmentData) {
    return "Hello! I'm here to have a conversation with you. How can I help you today?";
  }

  const { pattern, pain_level, cycle_length } = assessmentData;
  return `Hello! I see you've shared your menstrual health assessment results showing a ${pattern} pattern. With a ${pain_level}/10 pain level and ${cycle_length}-day cycles, there's definitely valuable information we can explore together. What aspects of your results would you like to discuss first?`;
};

/**
 * Generate fallback follow-up response when AI fails
 * @param messageText - User message
 * @param conversationHistory - Conversation history
 * @param assessmentPattern - Assessment pattern
 * @returns Fallback response content
 */
const generateFallbackFollowUpResponse = (
  messageText: string,
  conversationHistory: MessageRecord[],
  assessmentPattern: string | null
): string => {
  const messageCount = conversationHistory.length;

  if (assessmentPattern) {
    return `I appreciate you continuing our discussion about your ${assessmentPattern} assessment. Based on what you've shared, I'd like to explore this further with you. What aspects would you like to dive deeper into?`;
  }

  if (messageCount < 5) {
    return "Thank you for sharing that with me. I'm interested to learn more about your perspective on this. Can you tell me more about what you're thinking?";
  } else {
    return "Our conversation has been really insightful so far. Building on what we've discussed, I'm curious to hear more about your thoughts on this topic.";
  }
};

/**
 * Generate contextual AI response with enhanced analysis
 * @param messageText - Current user message
 * @param conversationHistory - Previous messages
 * @param assessmentData - Assessment data for initial conversations
 * @param assessmentPattern - Assessment pattern for follow-ups
 * @returns Enhanced AI response
 */
export const generateContextualAIResponse = async (
  messageText: string,
  conversationHistory: MessageRecord[],
  assessmentData: AssessmentData | null = null,
  assessmentPattern: string | null = null
): Promise<any> => {
  try {
    const isInitial = conversationHistory.length === 0;

    if (isInitial) {
      return await generateAIResponse(messageText, conversationHistory, assessmentData);
    }

    // Analyze conversation for patterns and context
    const patterns = analyzeConversationPatterns(conversationHistory);

    const enhancedSystemPrompt = buildFollowUpSystemPrompt(assessmentPattern) +
      `\n\nConversation context: ${patterns.summary}`;

    const formattedHistory = formatMessagesForAI(conversationHistory, {
      includeSystemMessage: true,
      systemMessage: enhancedSystemPrompt,
      maxHistory: 15
    });

    formattedHistory.push({
      role: 'user',
      content: messageText
    });

    const aiResponse = await callGeminiAPI(formattedHistory);

    const metadata: AIResponseMetadata = {
      model: 'gemini-pro',
      conversation_patterns: patterns,
      enhanced_context: true,
      assessment_pattern: assessmentPattern,
      conversation_length: conversationHistory.length,
      is_follow_up: true,
      generated_at: new Date().toISOString(),
      ...aiResponse.metadata
    };

    return buildAIResponse(aiResponse.content, metadata);

  } catch (error) {
    logger.error('Error generating contextual AI response:', error);
    throw error;
  }
};

/**
 * Analyze conversation for patterns and context
 * @param conversationHistory - Previous messages
 * @returns Analysis results
 */
const analyzeConversationPatterns = (conversationHistory: MessageRecord[]): ConversationPatterns => {
  const userMessages = conversationHistory.filter(msg => msg.role === 'user');
  const topics = extractTopics(userMessages);
  const sentiment = analyzeSentiment(userMessages);

  return {
    summary: `${userMessages.length} user messages, topics: ${topics.join(', ')}, sentiment: ${sentiment}`,
    topics,
    sentiment,
    messageCount: userMessages.length
  };
};

/**
 * Extract topics from user messages
 * @param userMessages - User messages
 * @returns Detected topics
 */
const extractTopics = (userMessages: MessageRecord[]): string[] => {
  const topicKeywords: Record<string, string[]> = {
    'career': ['career', 'job', 'work', 'profession'],
    'assessment': ['assessment', 'test', 'result', 'score'],
    'personal': ['personal', 'myself', 'identity', 'who am i'],
    'skills': ['skill', 'ability', 'talent', 'strength']
  };

  const allText = userMessages.map(msg => msg.content).join(' ').toLowerCase();
  const detectedTopics: string[] = [];

  for (const [topic, keywords] of Object.entries(topicKeywords)) {
    if (keywords.some(keyword => allText.includes(keyword))) {
      detectedTopics.push(topic);
    }
  }

  return detectedTopics.length > 0 ? detectedTopics : ['general'];
};

/**
 * Analyze overall sentiment of user messages
 * @param userMessages - User messages
 * @returns Overall sentiment
 */
const analyzeSentiment = (userMessages: MessageRecord[]): string => {
  const positive = ['good', 'great', 'love', 'like', 'awesome', 'helpful'];
  const negative = ['bad', 'confused', 'frustrated', 'difficult', 'unclear'];

  const allText = userMessages.map(msg => msg.content).join(' ').toLowerCase();
  const hasPositive = positive.some(word => allText.includes(word));
  const hasNegative = negative.some(word => allText.includes(word));

  if (hasPositive && !hasNegative) return 'positive';
  if (hasNegative && !hasPositive) return 'negative';
  return 'neutral';
};
