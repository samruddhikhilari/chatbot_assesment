import { Response } from 'express';
import logger from '../../../services/logger.js';
import { sendMessageFlow } from '../../../models/chat/message/send-message-flow/sendMessageFlow.js';
import { AuthenticatedRequest } from '../../types.js';

interface SendMessageBody {
  message: string;
  conversationId?: string | number;
  assessment_id?: string | number;
}

/**
 * Send a message to the AI and get a response
 * Clean controller that delegates to model layer
 */
export const sendMessage = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { message, conversationId, assessment_id } = req.body as SendMessageBody;
    const { chatId } = req.params;
    const userId = req.user?.id;

    // Use chatId from URL params if conversationId not in body
    const finalConversationId = conversationId || chatId;

    logger.info(`Processing message for user: ${userId}`, { conversationId: finalConversationId, assessment_id, message: message.substring(0, 50) });

    // Validate required parameters
    if (!userId) {
      logger.error('User ID is missing in the request');
      res.status(400).json({ error: 'User identification is required' });
      return;
    }

    if (!message) {
      logger.error('Message is empty');
      res.status(400).json({ error: 'Message is required' });
      return;
    }

    logger.info(`Calling sendMessageFlow with userId: ${userId}, conversationId: ${finalConversationId}`);
    // Delegate to model layer for the complete workflow
    const result = await sendMessageFlow(userId, message, finalConversationId, assessment_id);

    logger.info(`sendMessageFlow returned:`, result);

    if (!result.success) {
      logger.error('sendMessageFlow returned success: false');
      res.status(400).json({ error: 'Failed to process message' });
      return;
    }

    logger.info(`Sending response with assistant message: ${result.assistantMessage.content.substring(0, 50)}...`);
    // Return clean response
    res.status(200).json({
      message: result.assistantMessage.content,
      conversationId: result.conversationId,
    });

  } catch (error: any) {
    logger.error('Error in sendMessage controller:', error);

    // Handle specific error types
    if (error.message.includes('Conversation not found')) {
      logger.error('Conversation not found error');
      res.status(404).json({ error: 'Conversation not found' });
      return;
    }

    logger.error(`Sending 500 error response: ${error.message}`);
    res.status(500).json({
      error: 'Failed to process message',
      details: error.message
    });
  }
};
