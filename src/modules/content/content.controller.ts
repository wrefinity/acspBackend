import { Request, Response } from 'express';
import {
  getCarouselSlides, createCarouselSlide, deleteCarouselSlide,
  getAnnouncements, createAnnouncement, deleteAnnouncement,
  getEvents, createEvent, deleteEvent,
  getBlogs, createBlog, deleteBlog,
  getGalleryImages, createGalleryImage, deleteGalleryImage,
  getExecutives, createExecutive, updateExecutive, deleteExecutive,
  getFounderMessages, getAllFounderMessages, createFounderMessage, updateFounderMessage, deleteFounderMessage,
  getFoundingLeaders, getAllFoundingLeaders, createFoundingLeader, updateFoundingLeader, deleteFoundingLeader,
  getAdminStats,
} from './content.service';

const handle = (fn: () => Promise<any>, res: Response) =>
  fn().then(data => res.json(data)).catch((err: any) => res.status(err.status || 500).json({ message: err.message || 'Server error' }));

// ─── Carousel ─────────────────────────────────────────────────────────────────

export const listCarousel = (_req: Request, res: Response) =>
  handle(() => getCarouselSlides(), res);

export const addCarouselSlide = async (req: Request, res: Response) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Image is required' });
    const slide = await createCarouselSlide(req.body, req.file.buffer);
    return res.status(201).json(slide);
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message || 'Server error' });
  }
};

export const removeCarouselSlide = async (req: Request, res: Response) => {
  try {
    await deleteCarouselSlide(req.params.id);
    return res.json({ message: 'Slide deleted successfully' });
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message || 'Server error' });
  }
};

// ─── Announcements ────────────────────────────────────────────────────────────

export const listAnnouncements = (_req: Request, res: Response) =>
  handle(() => getAnnouncements(), res);

export const addAnnouncement = async (req: Request, res: Response) => {
  try {
    const announcement = await createAnnouncement(req.body);
    return res.status(201).json(announcement);
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message || 'Server error' });
  }
};

export const removeAnnouncement = async (req: Request, res: Response) => {
  try {
    await deleteAnnouncement(req.params.id);
    return res.json({ message: 'Announcement deleted successfully' });
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message || 'Server error' });
  }
};

// ─── Events ───────────────────────────────────────────────────────────────────

export const listEvents = (_req: Request, res: Response) =>
  handle(() => getEvents(), res);

export const addEvent = async (req: Request, res: Response) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Cover image is required' });
    const event = await createEvent(req.body, req.file.buffer);
    return res.status(201).json(event);
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message || 'Server error' });
  }
};

export const removeEvent = async (req: Request, res: Response) => {
  try {
    await deleteEvent(req.params.id);
    return res.json({ message: 'Event deleted successfully' });
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message || 'Server error' });
  }
};

// ─── Blogs ────────────────────────────────────────────────────────────────────
export const listBlogs = (_req: Request, res: Response) =>
  handle(() => getBlogs(), res);

export const addBlog = async (req: Request, res: Response) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Cover image is required' });
    const blog = await createBlog(req.body, req.file.buffer);
    return res.status(201).json(blog);
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message || 'Server error' });
  }
};

export const removeBlog = async (req: Request, res: Response) => {
  try {
    await deleteBlog(req.params.id);
    return res.json({ message: 'Blog deleted successfully' });
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message || 'Server error' });
  }
};

// ─── Gallery ──────────────────────────────────────────────────────────────────

export const listGallery = (_req: Request, res: Response) =>
  handle(() => getGalleryImages(), res);

export const addGalleryImage = async (req: Request, res: Response) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Image is required' });
    const image = await createGalleryImage(req.body, req.file.buffer);
    return res.status(201).json(image);
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message || 'Server error' });
  }
};

export const removeGalleryImage = async (req: Request, res: Response) => {
  try {
    await deleteGalleryImage(req.params.id);
    return res.json({ message: 'Image deleted successfully' });
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message || 'Server error' });
  }
};

// ─── Executives ───────────────────────────────────────────────────────────────

export const listExecutives = (_req: Request, res: Response) =>
  handle(() => getExecutives(), res);

export const addExecutive = async (req: Request, res: Response) => {
  try {
    const executive = await createExecutive(req.body, req.file?.buffer);
    return res.status(201).json(executive);
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message || 'Server error' });
  }
};

export const editExecutive = async (req: Request, res: Response) => {
  try {
    const executive = await updateExecutive(req.params.id, req.body, req.file?.buffer);
    return res.json(executive);
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message || 'Server error' });
  }
};

export const removeExecutive = async (req: Request, res: Response) => {
  try {
    await deleteExecutive(req.params.id);
    return res.json({ message: 'Executive deleted successfully' });
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message || 'Server error' });
  }
};

// ─── Founder Messages ─────────────────────────────────────────────────────────

export const listFounderMessages = (_req: Request, res: Response) =>
  handle(() => getFounderMessages(), res);

export const listAllFounderMessages = (_req: Request, res: Response) =>
  handle(() => getAllFounderMessages(), res);

export const addFounderMessage = async (req: Request, res: Response) => {
  try {
    const message = await createFounderMessage(req.body);
    return res.status(201).json(message);
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message || 'Server error' });
  }
};

export const editFounderMessage = async (req: Request, res: Response) => {
  try {
    const message = await updateFounderMessage(req.params.id, req.body);
    return res.json(message);
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message || 'Server error' });
  }
};

export const removeFounderMessage = async (req: Request, res: Response) => {
  try {
    await deleteFounderMessage(req.params.id);
    return res.json({ message: 'Founder message deleted successfully' });
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message || 'Server error' });
  }
};

// ─── Founding Leaders ─────────────────────────────────────────────────────────

export const listFoundingLeaders = (_req: Request, res: Response) =>
  handle(() => getFoundingLeaders(), res);

export const listAllFoundingLeaders = (_req: Request, res: Response) =>
  handle(() => getAllFoundingLeaders(), res);

export const addFoundingLeader = async (req: Request, res: Response) => {
  try {
    const leader = await createFoundingLeader(req.body, req.file?.buffer);
    return res.status(201).json(leader);
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message || 'Server error' });
  }
};

export const editFoundingLeader = async (req: Request, res: Response) => {
  try {
    const leader = await updateFoundingLeader(req.params.id, req.body, req.file?.buffer);
    return res.json(leader);
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message || 'Server error' });
  }
};

export const removeFoundingLeader = async (req: Request, res: Response) => {
  try {
    await deleteFoundingLeader(req.params.id);
    return res.json({ message: 'Founding leader deleted successfully' });
  } catch (err: any) {
    return res.status(err.status || 500).json({ message: err.message || 'Server error' });
  }
};

// ─── Stats ────────────────────────────────────────────────────────────────────

export const stats = (_req: Request, res: Response) =>
  handle(() => getAdminStats(), res);
