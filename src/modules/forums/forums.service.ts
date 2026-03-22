import Forum from '../../models/Forum';
import ForumThread from '../../models/ForumThread';
import ForumPost from '../../models/ForumPost';

export const getForums = () =>
  Forum.find().sort({ createdAt: -1 });

export const createForum = async (name: string, description: string) => {
  const forum = new Forum({ name, description });
  await forum.save();
  return forum;
};

export const deleteForum = async (id: string) => {
  const forum = await Forum.findByIdAndDelete(id);
  if (!forum) throw Object.assign(new Error('Forum not found'), { status: 404 });
};

export const getThreadsByForum = async (forumId: string) => {
  return ForumThread.find({ forum: forumId }).sort({ createdAt: -1 }).populate('author', 'name');
};

export const getThreadById = async (threadId: string) => {
  const thread = await ForumThread.findById(threadId).populate('author', 'name');
  if (!thread) throw Object.assign(new Error('Thread not found'), { status: 404 });
  return thread;
};

export const createThread = async (forumId: string, userId: string, title: string, content: string) => {
  const thread = new ForumThread({
    title,
    content,
    author: userId,
    forum: forumId,
    posts: [],
  });
  await thread.save();
  return thread;
};

export const createReply = async (threadId: string, userId: string, content: string) => {
  const thread = await ForumThread.findById(threadId);
  if (!thread) throw Object.assign(new Error('Thread not found'), { status: 404 });

  const post = new ForumPost({ content, author: userId, thread: threadId });
  await post.save();

  thread.posts.push(post._id as any);
  await thread.save();

  return post;
};
