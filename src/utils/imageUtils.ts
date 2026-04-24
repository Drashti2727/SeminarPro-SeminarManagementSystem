/**
 * Returns a relevant Unsplash image URL based on keywords in the title or description.
 */
export const getTopicImage = (title: string, description: string = ''): string => {
  const combined = (title + ' ' + description).toLowerCase();
  
  const topics = [
    { keywords: ['java', 'spring', 'backend', 'server', 'coding', 'programming', 'software', 'development'], url: 'https://images.unsplash.com/photo-1587620962725-abab7fe55159?auto=format&fit=crop&q=80&w=800' },
    { keywords: ['react', 'frontend', 'javascript', 'ui', 'ux', 'design', 'web', 'app', 'interface'], url: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&q=80&w=800' },
    { keywords: ['machine learning', 'ai', 'data', 'science', 'python', 'intelligence', 'neural', 'robotics'], url: 'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?auto=format&fit=crop&q=80&w=800' },
    { keywords: ['cyber', 'security', 'hacking', 'network', 'protection', 'privacy', 'encryption'], url: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=800' },
    { keywords: ['business', 'management', 'leadership', 'startup', 'finance', 'marketing', 'strategy'], url: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&q=80&w=800' },
    { keywords: ['health', 'medical', 'doctor', 'science', 'biology', 'medicine', 'healthcare'], url: 'https://images.unsplash.com/photo-1505751172107-5739a00723a5?auto=format&fit=crop&q=80&w=800' },
    { keywords: ['education', 'learning', 'university', 'college', 'study', 'academic', 'research'], url: 'https://images.unsplash.com/photo-1523050335456-c384474b5eb9?auto=format&fit=crop&q=80&w=800' },
    { keywords: ['art', 'creative', 'painting', 'music', 'culture', 'photography', 'design'], url: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&q=80&w=800' },
    { keywords: ['environment', 'nature', 'green', 'sustainability', 'earth', 'climate', 'energy'], url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=800' },
    { keywords: ['blockchain', 'crypto', 'bitcoin', 'ethereum', 'decentralized'], url: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&q=80&w=800' },
    { keywords: ['cloud', 'aws', 'azure', 'devops', 'infrastructure'], url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=800' }
  ];

  for (const topic of topics) {
    if (topic.keywords.some(kw => combined.includes(kw))) {
      return topic.url;
    }
  }

  // Default academic/seminar image
  return 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=1170&auto=format&fit=crop';
};
