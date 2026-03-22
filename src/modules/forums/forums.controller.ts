import { Request, Response } from 'express';
import {
  getForums,
  createForum,
  deleteForum,
  getThreadsByForum,
  getThreadById,
  createThread,
  createReply,
} from './forums.service';

interface AuthRequest extends Request {
  user?: any;
}

export const listForums = async (_req: Request, res: Response) => {
  try {
    const forums = await getForums();
    return res.json(forums);
  } catch {
    return res.status(500).json({ message: 'Server error' });
  }
};

export const addForum = async (req: Request, res: Response) => {
  try {
    const { name, description } = req.body;
    const forum = await createForum(name, description);
    return res.status(201).json({ message: 'Forum created successfully', forum });
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message || 'Server error' });
  }
};

export const removeForum = async (req: Request, res: Response) => {
  try {
    await deleteForum(req.params.id);
    return res.json({ message: 'Forum deleted successfully' });
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message || 'Server error' });
  }
};

export const listThreads = async (req: Request, res: Response) => {
  try {
    const threads = await getThreadsByForum(req.params.forumId);
    return res.json(threads);
  } catch {
    return res.status(500).json({ message: 'Server error' });
  }
};

export const getThread = async (req: Request, res: Response) => {
  try {
    const thread = await getThreadById(req.params.threadId);
    return res.json(thread);
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message || 'Server error' });
  }
};

export const addThread = async (req: AuthRequest, res: Response) => {
  try {
    const { title, content } = req.body;
    const thread = await createThread(req.params.forumId, req.user.id, title, content);
    return res.status(201).json({ message: 'Thread created successfully', thread });
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message || 'Server error' });
  }
};

export const addReply = async (req: AuthRequest, res: Response) => {
  try {
    const { content } = req.body;
    const reply = await createReply(req.params.threadId, req.user.id, content);
    return res.status(201).json({ message: 'Reply added successfully', reply });
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message || 'Server error' });
  }
};

export const getPendingPosts = (_req: Request, res: Response) => {
  // Placeholder — implement when post moderation model is ready
  return res.json([]);
};

export const approvePost = (req: Request, res: Response) =>
  res.json({ message: 'Post approved successfully' });

export const rejectPost = (req: Request, res: Response) =>
  res.json({ message: 'Post rejected successfully', reason: req.body.reason });
