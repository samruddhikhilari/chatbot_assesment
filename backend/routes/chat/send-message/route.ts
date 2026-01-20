import express from 'express';
import { authenticateToken } from '../../auth/middleware/index.js';
import * as controller from './controller.js';

const router = express.Router();

// POST /api/chat/:chatId/message - Send a message to the AI and get a response (follow-up message)
router.post('/:chatId/message', authenticateToken, controller.sendMessage);

export default router;
