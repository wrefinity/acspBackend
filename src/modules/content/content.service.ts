import CarouselSlide from '../../models/CarouselSlide';
import Announcement from '../../models/Announcement';
import Event from '../../models/Event';
import Blog from '../../models/Blog';
import GalleryImage from '../../models/GalleryImage';
import Executive from '../../models/Executive';
import FounderMessage from '../../models/FounderMessage';
import FoundingLeader from '../../models/FoundingLeader';
import User from '../../models/User';
import Forum from '../../models/Forum';
import ForumThread from '../../models/ForumThread';
import { uploadToCloudinary } from '../../middleware/upload';

// ─── Carousel ─────────────────────────────────────────────────────────────────

export const getCarouselSlides = () =>
  CarouselSlide.find().sort({ order: 1 });

export const createCarouselSlide = async (data: any, fileBuffer: Buffer) => {
  const imageUrl = await uploadToCloudinary(fileBuffer, 'acsp/carousel');
  const slide = new CarouselSlide({ ...data, imageUrl });
  await slide.save();
  return slide;
};

export const deleteCarouselSlide = async (id: string) => {
  const slide = await CarouselSlide.findByIdAndDelete(id);
  if (!slide) throw Object.assign(new Error('Slide not found'), { status: 404 });
};

// ─── Announcements ────────────────────────────────────────────────────────────

export const getAnnouncements = () =>
  Announcement.find().sort({ createdAt: -1 });

export const createAnnouncement = async (data: any) => {
  const announcement = new Announcement(data);
  await announcement.save();
  return announcement;
};

export const deleteAnnouncement = async (id: string) => {
  const announcement = await Announcement.findByIdAndDelete(id);
  if (!announcement) throw Object.assign(new Error('Announcement not found'), { status: 404 });
};

// ─── Events ───────────────────────────────────────────────────────────────────

export const getEvents = () =>
  Event.find().sort({ createdAt: -1 });

export const createEvent = async (data: any, fileBuffer: Buffer) => {
  const imageUrl = await uploadToCloudinary(fileBuffer, 'acsp/events');
  const event = new Event({ ...data, imageUrl });
  await event.save();
  return event;
};

export const deleteEvent = async (id: string) => {
  const event = await Event.findByIdAndDelete(id);
  if (!event) throw Object.assign(new Error('Event not found'), { status: 404 });
};

// ─── Blogs ────────────────────────────────────────────────────────────────────

export const getBlogs = () =>
  Blog.find().sort({ createdAt: -1 });

export const createBlog = async (data: any, fileBuffer: Buffer) => {
  const image = await uploadToCloudinary(fileBuffer, 'acsp/blogs');
  const blog = new Blog({
    ...data,
    date: new Date().toISOString().split('T')[0],
    image,
  });
  await blog.save();
  return blog;
};

export const deleteBlog = async (id: string) => {
  const blog = await Blog.findByIdAndDelete(id);
  if (!blog) throw Object.assign(new Error('Blog not found'), { status: 404 });
};

// ─── Gallery ──────────────────────────────────────────────────────────────────

export const getGalleryImages = () =>
  GalleryImage.find().sort({ createdAt: -1 });

export const createGalleryImage = async (data: any, fileBuffer: Buffer) => {
  const url = await uploadToCloudinary(fileBuffer, 'acsp/gallery');
  const image = new GalleryImage({ ...data, url });
  await image.save();
  return image;
};

export const deleteGalleryImage = async (id: string) => {
  const image = await GalleryImage.findByIdAndDelete(id);
  if (!image) throw Object.assign(new Error('Image not found'), { status: 404 });
};

// ─── Executives ───────────────────────────────────────────────────────────────

export const getExecutives = () =>
  Executive.find().sort({ order: 1, createdAt: -1 });

export const createExecutive = async (data: any, fileBuffer?: Buffer) => {
  let imageUrl = '';
  if (fileBuffer) {
    imageUrl = await uploadToCloudinary(fileBuffer, 'acsp/executives');
  } else if (data.imageUrl) {
    imageUrl = data.imageUrl;
  } else {
    throw Object.assign(new Error('Image is required'), { status: 400 });
  }

  const executive = new Executive({
    name: data.name,
    position: data.position,
    bio: data.bio,
    imageUrl,
    order: parseInt(data.order) || 0,
    isActive: data.isActive !== undefined ? data.isActive : true,
  });
  await executive.save();
  return executive;
};

export const updateExecutive = async (id: string, data: any, fileBuffer?: Buffer) => {
  const executive = await Executive.findById(id);
  if (!executive) throw Object.assign(new Error('Executive not found'), { status: 404 });

  executive.name = data.name;
  executive.position = data.position;
  executive.bio = data.bio;
  executive.order = parseInt(data.order) || 0;
  executive.isActive = data.isActive !== undefined ? data.isActive : executive.isActive;

  if (fileBuffer) {
    executive.imageUrl = await uploadToCloudinary(fileBuffer, 'acsp/executives');
  }

  await executive.save();
  return executive;
};

export const deleteExecutive = async (id: string) => {
  const executive = await Executive.findByIdAndDelete(id);
  if (!executive) throw Object.assign(new Error('Executive not found'), { status: 404 });
};

// ─── Founder Messages ─────────────────────────────────────────────────────────

export const getFounderMessages = () =>
  FounderMessage.find({ isPublished: true }).sort({ createdAt: -1 });

export const getAllFounderMessages = () =>
  FounderMessage.find().sort({ createdAt: -1 });

export const createFounderMessage = async (data: any) => {
  const message = new FounderMessage(data);
  await message.save();
  return message;
};

export const updateFounderMessage = async (id: string, data: any) => {
  const message = await FounderMessage.findById(id);
  if (!message) throw Object.assign(new Error('Founder message not found'), { status: 404 });

  message.newsletterTitle = data.newsletterTitle;
  message.edition = data.edition;
  message.date = data.date;
  message.content = data.content;
  message.authorName = data.authorName;
  message.authorTitle = data.authorTitle;
  if (data.isPublished !== undefined) {
    message.isPublished = data.isPublished === 'true' || data.isPublished === true;
  }

  await message.save();
  return message;
};

export const deleteFounderMessage = async (id: string) => {
  const message = await FounderMessage.findByIdAndDelete(id);
  if (!message) throw Object.assign(new Error('Founder message not found'), { status: 404 });
};

// ─── Founding Leaders ─────────────────────────────────────────────────────────

export const getFoundingLeaders = () =>
  FoundingLeader.find({ isActive: true }).sort({ order: 1 });

export const getAllFoundingLeaders = () =>
  FoundingLeader.find().sort({ order: 1 });

export const createFoundingLeader = async (data: any, fileBuffer?: Buffer) => {
  let imageUrl = '';
  if (fileBuffer) {
    imageUrl = await uploadToCloudinary(fileBuffer, 'acsp/founding-leaders');
  } else if (data.imageUrl) {
    imageUrl = data.imageUrl;
  } else {
    throw Object.assign(new Error('Image is required'), { status: 400 });
  }

  const leader = new FoundingLeader({
    name: data.name,
    role: data.role,
    bio: data.bio,
    imageUrl,
    order: parseInt(data.order) || 0,
    isActive: data.isActive !== undefined ? data.isActive === 'true' || data.isActive === true : true,
  });
  await leader.save();
  return leader;
};

export const updateFoundingLeader = async (id: string, data: any, fileBuffer?: Buffer) => {
  const leader = await FoundingLeader.findById(id);
  if (!leader) throw Object.assign(new Error('Founding leader not found'), { status: 404 });

  leader.name = data.name;
  leader.role = data.role;
  leader.bio = data.bio;
  leader.order = parseInt(data.order) || 0;
  leader.isActive = data.isActive !== undefined
    ? data.isActive === 'true' || data.isActive === true
    : leader.isActive;

  if (fileBuffer) {
    leader.imageUrl = await uploadToCloudinary(fileBuffer, 'acsp/founding-leaders');
  }

  await leader.save();
  return leader;
};

export const deleteFoundingLeader = async (id: string) => {
  const leader = await FoundingLeader.findByIdAndDelete(id);
  if (!leader) throw Object.assign(new Error('Founding leader not found'), { status: 404 });
};

// ─── Stats ────────────────────────────────────────────────────────────────────

export const getAdminStats = async () => {
  const [
    totalUsers, verifiedUsers, pendingUsers, bannedUsers,
    totalBlogs, totalEvents, totalAnnouncements, totalGallery,
    totalNewsletters, totalForums, totalThreads, recentUsers,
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

  return {
    users: { total: totalUsers, verified: verifiedUsers, pending: pendingUsers, banned: bannedUsers },
    content: {
      blogs: totalBlogs, events: totalEvents, announcements: totalAnnouncements,
      gallery: totalGallery, newsletters: totalNewsletters, forums: totalForums, threads: totalThreads,
    },
    recentUsers,
  };
};
