import { posts } from '../lib/posts.server';

// The landing page shows the blog link when there is a post to read
export const load = () => ({ blog: posts.length > 0 });
