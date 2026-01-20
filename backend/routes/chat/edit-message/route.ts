import express from 'express';
import { authenticateToken } from '../../auth/middleware/index.js';
import * as controller from './controller.js';

const router = express.Router();

// PUT /api/chat/:conversationId/message/:messageId/edit - Edit a message and regenerate response
router.put('/:conversationId/message/:messageId/edit', authenticateToken, controller.editMessage);

export default router;
