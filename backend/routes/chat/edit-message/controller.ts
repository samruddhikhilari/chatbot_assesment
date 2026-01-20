import { Response } from 'express';
import logger from '../../../services/logger.js';
import { editMessageWithRegeneration } from '../../../models/chat/message/1-user-message/add-message/edit-message.js/editMessageRegeneration.js';
import { AuthenticatedRequest } from '../../types.js';

interface EditMessageBody {
    newContent: string;
}

/**
 * Edit a message and regenerate the response
 */
export const editMessage = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
        const { newContent } = req.body as EditMessageBody;
        const { conversationId, messageId } = req.params;
        const userId = req.user?.id;

        logger.info(`Editing message ${messageId} in conversation ${conversationId} for user: ${userId}`);

        if (!userId) {
            res.status(400).json({ error: 'User identification is required' });
            return;
        }

        if (!newContent) {
            res.status(400).json({ error: 'New content is required' });
            return;
        }

        const result = await editMessageWithRegeneration(
            conversationId,
            messageId,
            userId,
            newContent
        );

        res.status(200).json({
            success: true,
            updatedMessage: result.updatedMessage,
            newResponse: result.newResponse,
            deletedMessageIds: result.deletedMessageIds,
            conversationId: result.conversationId
        });

    } catch (error: any) {
        logger.error('Error in editMessage controller:', error);

        if (error.message.includes('User does not own this conversation')) {
            res.status(403).json({ error: 'Access denied' });
            return;
        }

        res.status(500).json({
            error: 'Failed to edit message',
            details: error.message
        });
    }
};
