import express, { Request, Response } from 'express';
import { authenticateToken, requireAdmin } from '../middleware/auth';
import { upload, uploadToCloudinary } from '../middleware/upload';
import { body, validationResult } from 'express-validator';

import CarouselSlide from '../models/CarouselSlide';
import Announcement from '../models/Announcement';
import Event from '../models/Event';
import Blog from '../models/Blog';
import GalleryImage from '../models/GalleryImage';
import Executive from '../models/Executive';
import FounderMessage from '../models/FounderMessage';
import FoundingLeader from '../models/FoundingLeader';
import User from '../models/User';
import Forum from '../models/Forum';
import ForumThread from '../models/ForumThread';

const router = express.Router();

// Carousel Routes
router.get('/carousel', async (req: Request, res: Response) => {
    try {
        const slides = await CarouselSlide.find().sort({ order: 1 });
        res.json(slides);
    } catch (error) {
        console.error('Get carousel error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.post('/carousel', authenticateToken, requireAdmin, upload.single('image'), [
    body('title').notEmpty().withMessage('Title is required'),
    body('subtitle').notEmpty().withMessage('Subtitle is required'),
    body('ctaText').notEmpty().withMessage('CTA text is required'),
    body('ctaLink').isURL().withMessage('Valid URL is required for CTA link'),
    body('order').isInt({ min: 0 }).withMessage('Order must be a non-negative integer')
], async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg });
    }
    if (!req.file) {
        return res.status(400).json({ message: 'Image is required' });
    }

    try {
        const imageUrl = await uploadToCloudinary(req.file.buffer, 'acsp/carousel');

        const newSlide = new CarouselSlide({
            ...req.body,
            imageUrl,
        });
        await newSlide.save();
        res.status(201).json(newSlide);
    } catch (error: any) {
        console.error('Create carousel slide error:', error);
        res.status(500).json({ message: error.message || 'Server error' });
    }
    return res;
});

router.delete('/carousel/:id', authenticateToken, requireAdmin, async (req: Request, res: Response) => {
    try {
        const deletedSlide = await CarouselSlide.findByIdAndDelete(req.params.id);
        if (!deletedSlide) {
            return res.status(404).json({ message: 'Slide not found' });
        }
        res.json({ message: 'Slide deleted successfully' });
    } catch (error) {
        console.error('Delete carousel slide error:', error);
        res.status(500).json({ message: 'Server error' });
    }
    return res;
});


// Announcement Routes
router.get('/announcements', async (req: Request, res: Response) => {
    try {
        const announcements = await Announcement.find().sort({ createdAt: -1 });
        res.json(announcements);
    } catch (error) {
        console.error('Get announcements error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.post('/announcements', authenticateToken, requireAdmin, [
    body('title').notEmpty().withMessage('Title is required'),
    body('description').notEmpty().withMessage('Description is required'),
    body('category').notEmpty().withMessage('Category is required'),
], async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg });
    }

    try {
        const newAnnouncement = new Announcement(req.body);
        await newAnnouncement.save();
        res.status(201).json(newAnnouncement);
    } catch (error) {
        console.error('Create announcement error:', error);
        res.status(500).json({ message: 'Server error' });
    }
    return res;
});

router.delete('/announcements/:id', authenticateToken, requireAdmin, async (req: Request, res: Response) => {
    try {
        const deletedAnnouncement = await Announcement.findByIdAndDelete(req.params.id);
        if (!deletedAnnouncement) {
            return res.status(404).json({ message: 'Announcement not found' });
        }
        res.json({ message: 'Announcement deleted successfully' });
    } catch (error) {
        console.error('Delete announcement error:', error);
        res.status(500).json({ message: 'Server error' });
    }
    return res;
});

// Event Routes
router.get('/events', async (req: Request, res: Response) => {
    try {
        const events = await Event.find().sort({ createdAt: -1 });
        res.json(events);
    } catch (error) {
        console.error('Get events error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.post('/events', authenticateToken, requireAdmin, upload.single('image'), [
    body('title').notEmpty().withMessage('Title is required'),
    body('date').notEmpty().withMessage('Date is required'),
    body('time').notEmpty().withMessage('Time is required'),
    body('venue').notEmpty().withMessage('Venue is required'),
    body('type').isIn(['Physical', 'Virtual', 'Hybrid']).withMessage('Type must be Physical, Virtual, or Hybrid'),
    body('description').notEmpty().withMessage('Description is required')
], async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg });
    }
    if (!req.file) {
        return res.status(400).json({ message: 'Cover image is required' });
    }

    try {
        const imageUrl = await uploadToCloudinary(req.file.buffer, 'acsp/events');

        const newEvent = new Event({
            ...req.body,
            imageUrl,
        });
        await newEvent.save();
        res.status(201).json(newEvent);
    } catch (error: any) {
        console.error('Create event error:', error);
        res.status(500).json({ message: error.message || 'Server error' });
    }
    return res;
});

router.delete('/events/:id', authenticateToken, requireAdmin, async (req: Request, res: Response) => {
    try {
        const deletedEvent = await Event.findByIdAndDelete(req.params.id);
        if (!deletedEvent) {
            return res.status(404).json({ message: 'Event not found' });
        }
        res.json({ message: 'Event deleted successfully' });
    } catch (error) {
        console.error('Delete event error:', error);
        res.status(500).json({ message: 'Server error' });
    }
    return res;
});

// Blog Routes
router.get('/blogs', async (req: Request, res: Response) => {
    try {
        const blogs = await Blog.find().sort({ createdAt: -1 });
        res.json(blogs);
    } catch (error) {
        console.error('Get blogs error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.post('/blogs', authenticateToken, requireAdmin, upload.single('image'), [
    body('title').notEmpty().withMessage('Title is required'),
    body('excerpt').notEmpty().withMessage('Excerpt is required'),
    body('author').notEmpty().withMessage('Author is required'),
    body('category').notEmpty().withMessage('Category is required'),
    body('content').notEmpty().withMessage('Content is required')
], async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg });
    }
    if (!req.file) {
        return res.status(400).json({ message: 'Cover image is required' });
    }

    try {
        const image = await uploadToCloudinary(req.file.buffer, 'acsp/blogs');

        const newBlog = new Blog({
            ...req.body,
            date: new Date().toISOString().split('T')[0],
            image,
        });
        await newBlog.save();
        res.status(201).json(newBlog);
    } catch (error: any) {
        console.error('Create blog error:', error);
        res.status(500).json({ message: error.message || 'Server error' });
    }
    return res;
});

router.delete('/blogs/:id', authenticateToken, requireAdmin, async (req: Request, res: Response) => {
    try {
        const deletedBlog = await Blog.findByIdAndDelete(req.params.id);
        if (!deletedBlog) {
            return res.status(404).json({ message: 'Blog not found' });
        }
        res.json({ message: 'Blog deleted successfully' });
    } catch (error) {
        console.error('Delete blog error:', error);
        res.status(500).json({ message: 'Server error' });
    }
    return res;
});


// Gallery Routes
router.get('/gallery', async (req: Request, res: Response) => {
    try {
        const images = await GalleryImage.find().sort({ createdAt: -1 });
        res.json(images);
    } catch (error) {
        console.error('Get gallery error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.post('/gallery', authenticateToken, requireAdmin, upload.single('image'), [
    body('title').notEmpty().withMessage('Title is required'),
    body('category').notEmpty().withMessage('Category is required')
], async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg });
    }
    if (!req.file) {
        return res.status(400).json({ message: 'Image is required' });
    }

    try {
        const url = await uploadToCloudinary(req.file.buffer, 'acsp/gallery');

        const newImage = new GalleryImage({
            ...req.body,
            url,
        });
        await newImage.save();
        res.status(201).json(newImage);
    } catch (error: any) {
        console.error('Create gallery image error:', error);
        res.status(500).json({ message: error.message || 'Server error' });
    }
    return res;
});

router.delete('/gallery/:id', authenticateToken, requireAdmin, async (req: Request, res: Response) => {
    try {
        const deletedImage = await GalleryImage.findByIdAndDelete(req.params.id);
        if (!deletedImage) {
            return res.status(404).json({ message: 'Image not found' });
        }
        res.json({ message: 'Image deleted successfully' });
    } catch (error) {
        console.error('Delete gallery image error:', error);
        res.status(500).json({ message: 'Server error' });
    }
    return res;
});

// Executive Member Routes
router.get('/executives', async (req: Request, res: Response) => {
    try {
        const executives = await Executive.find().sort({ order: 1, createdAt: -1 });
        res.json(executives);
    } catch (error) {
        console.error('Get executives error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.post('/executives', authenticateToken, requireAdmin, upload.single('image'), [
    body('name').notEmpty().withMessage('Name is required'),
    body('position').notEmpty().withMessage('Position is required'),
    body('bio').notEmpty().withMessage('Bio is required'),
    body('order').isInt({ min: 0 }).withMessage('Order must be a non-negative integer').optional(),
], async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg });
    }

    try {
        let imageUrl = '';

        if (req.file) {
            imageUrl = await uploadToCloudinary(req.file.buffer, 'acsp/executives');
        } else if (req.body.imageUrl) {
            imageUrl = req.body.imageUrl;
        } else {
            return res.status(400).json({ message: 'Image is required' });
        }

        const newExecutive = new Executive({
            name: req.body.name,
            position: req.body.position,
            bio: req.body.bio,
            imageUrl: imageUrl,
            order: parseInt(req.body.order) || 0,
            isActive: req.body.isActive !== undefined ? req.body.isActive : true
        });

        await newExecutive.save();
        res.status(201).json(newExecutive);
    } catch (error: any) {
        console.error('Create executive error:', error);
        res.status(500).json({ message: error.message || 'Server error' });
    }
    return res;
});

router.put('/executives/:id', authenticateToken, requireAdmin, upload.single('image'), [
    body('name').notEmpty().withMessage('Name is required'),
    body('position').notEmpty().withMessage('Position is required'),
    body('bio').notEmpty().withMessage('Bio is required'),
    body('order').isInt({ min: 0 }).withMessage('Order must be a non-negative integer').optional(),
], async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg });
    }

    try {
        const executive = await Executive.findById(req.params.id);
        if (!executive) {
            return res.status(404).json({ message: 'Executive not found' });
        }

        // Update fields
        executive.name = req.body.name;
        executive.position = req.body.position;
        executive.bio = req.body.bio;
        executive.order = parseInt(req.body.order) || 0;
        executive.isActive = req.body.isActive !== undefined ? req.body.isActive : executive.isActive;

        if (req.file) {
            executive.imageUrl = await uploadToCloudinary(req.file.buffer, 'acsp/executives');
        }

        await executive.save();
        res.json(executive);
    } catch (error: any) {
        console.error('Update executive error:', error);
        res.status(500).json({ message: error.message || 'Server error' });
    }
    return res;
});

router.delete('/executives/:id', authenticateToken, requireAdmin, async (req: Request, res: Response) => {
    try {
        const deletedExecutive = await Executive.findByIdAndDelete(req.params.id);
        if (!deletedExecutive) {
            return res.status(404).json({ message: 'Executive not found' });
        }
        res.json({ message: 'Executive deleted successfully' });
    } catch (error) {
        console.error('Delete executive error:', error);
        res.status(500).json({ message: 'Server error' });
    }
    return res;
});

// Founder Message Routes
router.get('/founder-messages', async (req: Request, res: Response) => {
    try {
        const messages = await FounderMessage.find({ isPublished: true }).sort({ createdAt: -1 });
        res.json(messages);
    } catch (error) {
        console.error('Get founder messages error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.get('/founder-messages/all', authenticateToken, requireAdmin, async (req: Request, res: Response) => {
    try {
        const messages = await FounderMessage.find().sort({ createdAt: -1 });
        res.json(messages);
    } catch (error) {
        console.error('Get all founder messages error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.post('/founder-messages', authenticateToken, requireAdmin, [
    body('newsletterTitle').notEmpty().withMessage('Newsletter title is required'),
    body('edition').notEmpty().withMessage('Edition is required'),
    body('date').notEmpty().withMessage('Date is required'),
    body('content').notEmpty().withMessage('Content is required'),
    body('authorName').notEmpty().withMessage('Author name is required'),
    body('authorTitle').notEmpty().withMessage('Author title is required'),
], async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg });
    }

    try {
        const newMessage = new FounderMessage(req.body);
        await newMessage.save();
        res.status(201).json(newMessage);
    } catch (error) {
        console.error('Create founder message error:', error);
        res.status(500).json({ message: 'Server error' });
    }
    return res;
});

router.put('/founder-messages/:id', authenticateToken, requireAdmin, [
    body('newsletterTitle').notEmpty().withMessage('Newsletter title is required'),
    body('edition').notEmpty().withMessage('Edition is required'),
    body('date').notEmpty().withMessage('Date is required'),
    body('content').notEmpty().withMessage('Content is required'),
    body('authorName').notEmpty().withMessage('Author name is required'),
    body('authorTitle').notEmpty().withMessage('Author title is required'),
], async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg });
    }

    try {
        const message = await FounderMessage.findById(req.params.id);
        if (!message) {
            return res.status(404).json({ message: 'Founder message not found' });
        }

        message.newsletterTitle = req.body.newsletterTitle;
        message.edition = req.body.edition;
        message.date = req.body.date;
        message.content = req.body.content;
        message.authorName = req.body.authorName;
        message.authorTitle = req.body.authorTitle;
        if (req.body.isPublished !== undefined) {
            message.isPublished = req.body.isPublished === 'true' || req.body.isPublished === true;
        }

        await message.save();
        res.json(message);
    } catch (error) {
        console.error('Update founder message error:', error);
        res.status(500).json({ message: 'Server error' });
    }
    return res;
});

router.delete('/founder-messages/:id', authenticateToken, requireAdmin, async (req: Request, res: Response) => {
    try {
        const deleted = await FounderMessage.findByIdAndDelete(req.params.id);
        if (!deleted) {
            return res.status(404).json({ message: 'Founder message not found' });
        }
        res.json({ message: 'Founder message deleted successfully' });
    } catch (error) {
        console.error('Delete founder message error:', error);
        res.status(500).json({ message: 'Server error' });
    }
    return res;
});

// Founding Leader Routes
router.get('/founding-leaders', async (req: Request, res: Response) => {
    try {
        const leaders = await FoundingLeader.find({ isActive: true }).sort({ order: 1 });
        res.json(leaders);
    } catch (error) {
        console.error('Get founding leaders error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.get('/founding-leaders/all', authenticateToken, requireAdmin, async (req: Request, res: Response) => {
    try {
        const leaders = await FoundingLeader.find().sort({ order: 1 });
        res.json(leaders);
    } catch (error) {
        console.error('Get all founding leaders error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

router.post('/founding-leaders', authenticateToken, requireAdmin, upload.single('image'), [
    body('name').notEmpty().withMessage('Name is required'),
    body('role').notEmpty().withMessage('Role is required'),
    body('bio').notEmpty().withMessage('Bio is required'),
    body('order').isInt({ min: 0 }).withMessage('Order must be a non-negative integer').optional(),
], async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg });
    }

    try {
        let imageUrl = '';

        if (req.file) {
            imageUrl = await uploadToCloudinary(req.file.buffer, 'acsp/founding-leaders');
        } else if (req.body.imageUrl) {
            imageUrl = req.body.imageUrl;
        } else {
            return res.status(400).json({ message: 'Image is required' });
        }

        const newLeader = new FoundingLeader({
            name: req.body.name,
            role: req.body.role,
            bio: req.body.bio,
            imageUrl,
            order: parseInt(req.body.order) || 0,
            isActive: req.body.isActive !== undefined ? req.body.isActive === 'true' || req.body.isActive === true : true
        });

        await newLeader.save();
        res.status(201).json(newLeader);
    } catch (error: any) {
        console.error('Create founding leader error:', error);
        res.status(500).json({ message: error.message || 'Server error' });
    }
    return res;
});

router.put('/founding-leaders/:id', authenticateToken, requireAdmin, upload.single('image'), [
    body('name').notEmpty().withMessage('Name is required'),
    body('role').notEmpty().withMessage('Role is required'),
    body('bio').notEmpty().withMessage('Bio is required'),
    body('order').isInt({ min: 0 }).withMessage('Order must be a non-negative integer').optional(),
], async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg });
    }

    try {
        const leader = await FoundingLeader.findById(req.params.id);
        if (!leader) {
            return res.status(404).json({ message: 'Founding leader not found' });
        }

        leader.name = req.body.name;
        leader.role = req.body.role;
        leader.bio = req.body.bio;
        leader.order = parseInt(req.body.order) || 0;
        leader.isActive = req.body.isActive !== undefined ? req.body.isActive === 'true' || req.body.isActive === true : leader.isActive;

        if (req.file) {
            leader.imageUrl = await uploadToCloudinary(req.file.buffer, 'acsp/founding-leaders');
        }

        await leader.save();
        res.json(leader);
    } catch (error: any) {
        console.error('Update founding leader error:', error);
        res.status(500).json({ message: error.message || 'Server error' });
    }
    return res;
});

router.delete('/founding-leaders/:id', authenticateToken, requireAdmin, async (req: Request, res: Response) => {
    try {
        const deleted = await FoundingLeader.findByIdAndDelete(req.params.id);
        if (!deleted) {
            return res.status(404).json({ message: 'Founding leader not found' });
        }
        res.json({ message: 'Founding leader deleted successfully' });
    } catch (error) {
        console.error('Delete founding leader error:', error);
        res.status(500).json({ message: 'Server error' });
    }
    return res;
});

// Admin Stats Endpoint
router.get('/stats', authenticateToken, requireAdmin, async (req: Request, res: Response) => {
    try {
        const [
            totalUsers,
            verifiedUsers,
            pendingUsers,
            bannedUsers,
            totalBlogs,
            totalEvents,
            totalAnnouncements,
            totalGallery,
            totalNewsletters,
            totalForums,
            totalThreads,
            recentUsers,
        ] = await Promise.all([
            User.countDocuments(),
            User.countDocuments({ status: 'verified' }),
            User.countDocuments({ status: { $in: ['pending', 'pending_verification'] } }),
            User.countDocuments({ status: 'banned' }),
            Blog.countDocuments(),
            Event.countDocuments(),
            Announcement.countDocuments(),
            GalleryImage.countDocuments(),
            FounderMessage.countDocuments(),
            Forum.countDocuments(),
            ForumThread.countDocuments(),
            User.find().sort({ createdAt: -1 }).limit(8).select('name email status role createdAt'),
        ]);

        res.json({
            users: { total: totalUsers, verified: verifiedUsers, pending: pendingUsers, banned: bannedUsers },
            content: {
                blogs: totalBlogs,
                events: totalEvents,
                announcements: totalAnnouncements,
                gallery: totalGallery,
                newsletters: totalNewsletters,
                forums: totalForums,
                threads: totalThreads,
            },
            recentUsers,
        });
    } catch (error) {
        console.error('Stats error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

export default router;
