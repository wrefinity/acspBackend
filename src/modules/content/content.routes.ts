import express from 'express';
import { body } from 'express-validator';
import { authenticateToken, requireAdmin } from '../../middleware/auth';
import { upload } from '../../middleware/upload';
import { validateRequest } from '../../middleware/validateRequest';
import {
  listCarousel, addCarouselSlide, removeCarouselSlide,
  listAnnouncements, addAnnouncement, removeAnnouncement,
  listEvents, addEvent, removeEvent,
  listBlogs, addBlog, removeBlog,
  listGallery, addGalleryImage, removeGalleryImage,
  listExecutives, addExecutive, editExecutive, removeExecutive,
  listFounderMessages, listAllFounderMessages, addFounderMessage, editFounderMessage, removeFounderMessage,
  listFoundingLeaders, listAllFoundingLeaders, addFoundingLeader, editFoundingLeader, removeFoundingLeader,
  stats,
} from './content.controller';

const router = express.Router();

// ─── Carousel ─────────────────────────────────────────────────────────────────

router.get('/carousel', listCarousel);
router.post('/carousel', authenticateToken, requireAdmin, upload.single('image'), [
  body('title').notEmpty().withMessage('Title is required'),
  body('subtitle').notEmpty().withMessage('Subtitle is required'),
  body('ctaText').notEmpty().withMessage('CTA text is required'),
  body('ctaLink').isURL().withMessage('Valid URL is required for CTA link'),
  body('order').isInt({ min: 0 }).withMessage('Order must be a non-negative integer'),
], validateRequest, addCarouselSlide);
router.delete('/carousel/:id', authenticateToken, requireAdmin, removeCarouselSlide);

// ─── Announcements ────────────────────────────────────────────────────────────

router.get('/announcements', listAnnouncements);
router.post('/announcements', authenticateToken, requireAdmin, [
  body('title').notEmpty().withMessage('Title is required'),
  body('description').notEmpty().withMessage('Description is required'),
  body('category').notEmpty().withMessage('Category is required'),
], validateRequest, addAnnouncement);
router.delete('/announcements/:id', authenticateToken, requireAdmin, removeAnnouncement);

// ─── Events ───────────────────────────────────────────────────────────────────

router.get('/events', listEvents);
router.post('/events', authenticateToken, requireAdmin, upload.single('image'), [
  body('title').notEmpty().withMessage('Title is required'),
  body('date').notEmpty().withMessage('Date is required'),
  body('time').notEmpty().withMessage('Time is required'),
  body('venue').notEmpty().withMessage('Venue is required'),
  body('type').isIn(['Physical', 'Virtual', 'Hybrid']).withMessage('Type must be Physical, Virtual, or Hybrid'),
  body('description').notEmpty().withMessage('Description is required'),
], validateRequest, addEvent);
router.delete('/events/:id', authenticateToken, requireAdmin, removeEvent);

// ─── Blogs ────────────────────────────────────────────────────────────────────

router.get('/blogs', listBlogs);
router.post('/blogs', authenticateToken, requireAdmin, upload.single('image'), [
  body('title').notEmpty().withMessage('Title is required'),
  body('excerpt').notEmpty().withMessage('Excerpt is required'),
  body('author').notEmpty().withMessage('Author is required'),
  body('category').notEmpty().withMessage('Category is required'),
  body('content').notEmpty().withMessage('Content is required'),
], validateRequest, addBlog);
router.delete('/blogs/:id', authenticateToken, requireAdmin, removeBlog);

// ─── Gallery ──────────────────────────────────────────────────────────────────

router.get('/gallery', listGallery);
router.post('/gallery', authenticateToken, requireAdmin, upload.single('image'), [
  body('title').notEmpty().withMessage('Title is required'),
  body('category').notEmpty().withMessage('Category is required'),
], validateRequest, addGalleryImage);
router.delete('/gallery/:id', authenticateToken, requireAdmin, removeGalleryImage);

// ─── Executives ───────────────────────────────────────────────────────────────

router.get('/executives', listExecutives);
router.post('/executives', authenticateToken, requireAdmin, upload.single('image'), [
  body('name').notEmpty().withMessage('Name is required'),
  body('position').notEmpty().withMessage('Position is required'),
  body('bio').notEmpty().withMessage('Bio is required'),
  body('order').isInt({ min: 0 }).withMessage('Order must be a non-negative integer').optional(),
], validateRequest, addExecutive);
router.put('/executives/:id', authenticateToken, requireAdmin, upload.single('image'), [
  body('name').notEmpty().withMessage('Name is required'),
  body('position').notEmpty().withMessage('Position is required'),
  body('bio').notEmpty().withMessage('Bio is required'),
  body('order').isInt({ min: 0 }).withMessage('Order must be a non-negative integer').optional(),
], validateRequest, editExecutive);
router.delete('/executives/:id', authenticateToken, requireAdmin, removeExecutive);

// ─── Founder Messages ─────────────────────────────────────────────────────────

router.get('/founder-messages', listFounderMessages);
router.get('/founder-messages/all', authenticateToken, requireAdmin, listAllFounderMessages);
router.post('/founder-messages', authenticateToken, requireAdmin, [
  body('newsletterTitle').notEmpty().withMessage('Newsletter title is required'),
  body('edition').notEmpty().withMessage('Edition is required'),
  body('date').notEmpty().withMessage('Date is required'),
  body('content').notEmpty().withMessage('Content is required'),
  body('authorName').notEmpty().withMessage('Author name is required'),
  body('authorTitle').notEmpty().withMessage('Author title is required'),
], validateRequest, addFounderMessage);
router.put('/founder-messages/:id', authenticateToken, requireAdmin, [
  body('newsletterTitle').notEmpty().withMessage('Newsletter title is required'),
  body('edition').notEmpty().withMessage('Edition is required'),
  body('date').notEmpty().withMessage('Date is required'),
  body('content').notEmpty().withMessage('Content is required'),
  body('authorName').notEmpty().withMessage('Author name is required'),
  body('authorTitle').notEmpty().withMessage('Author title is required'),
], validateRequest, editFounderMessage);
router.delete('/founder-messages/:id', authenticateToken, requireAdmin, removeFounderMessage);

// ─── Founding Leaders ─────────────────────────────────────────────────────────

router.get('/founding-leaders', listFoundingLeaders);
router.get('/founding-leaders/all', authenticateToken, requireAdmin, listAllFoundingLeaders);
router.post('/founding-leaders', authenticateToken, requireAdmin, upload.single('image'), [
  body('name').notEmpty().withMessage('Name is required'),
  body('role').notEmpty().withMessage('Role is required'),
  body('bio').notEmpty().withMessage('Bio is required'),
  body('order').isInt({ min: 0 }).withMessage('Order must be a non-negative integer').optional(),
], validateRequest, addFoundingLeader);
router.put('/founding-leaders/:id', authenticateToken, requireAdmin, upload.single('image'), [
  body('name').notEmpty().withMessage('Name is required'),
  body('role').notEmpty().withMessage('Role is required'),
  body('bio').notEmpty().withMessage('Bio is required'),
  body('order').isInt({ min: 0 }).withMessage('Order must be a non-negative integer').optional(),
], validateRequest, editFoundingLeader);
router.delete('/founding-leaders/:id', authenticateToken, requireAdmin, removeFoundingLeader);

// ─── Stats ────────────────────────────────────────────────────────────────────

router.get('/stats', authenticateToken, requireAdmin, stats);

export default router;
