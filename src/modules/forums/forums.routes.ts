import express from 'express';
import { body } from 'express-validator';
import { authenticateToken, requireAdmin, requireVerifiedMember } from '../../middleware/auth';
import { validateRequest } from '../../middleware/validateRequest';
import {
  listForums,
  addForum,
  removeForum,
  listThreads,
  getThread,
  addThread,
  addReply,
  getPendingPosts,
  approvePost,
  rejectPost,
} from './forums.controller';

const router = express.Router();

router.get('/', authenticateToken, requireVerifiedMember, listForums);

router.post('/', authenticateToken, requireAdmin, [
  body('name').trim().isLength({ min: 1 }).withMessage('Name is required'),
  body('description').trim().isLength({ min: 1 }).withMessage('Description is required'),
], validateRequest, addForum);

router.delete('/:id', authenticateToken, requireAdmin, removeForum);

router.get('/:forumId/threads', authenticateToken, requireVerifiedMember, listThreads);

router.get('/threads/:threadId', authenticateToken, requireVerifiedMember, getThread);

router.post('/:forumId/threads', authenticateToken, requireVerifiedMember, [
  body('title').trim().isLength({ min: 5, max: 100 }).withMessage('Title must be between 5 and 100 characters'),
  body('content').trim().isLength({ min: 10 }).withMessage('Content must be at least 10 characters'),
], validateRequest, addThread);

router.post('/threads/:threadId/reply', authenticateToken, requireVerifiedMember, [
  body('content').trim().isLength({ min: 5 }).withMessage('Reply must be at least 5 characters'),
], validateRequest, addReply);

router.get('/posts/pending', authenticateToken, requireAdmin, getPendingPosts);
router.patch('/posts/:postId/approve', authenticateToken, requireAdmin, approvePost);
router.patch('/posts/:postId/reject', authenticateToken, requireAdmin, rejectPost);

export default router;
