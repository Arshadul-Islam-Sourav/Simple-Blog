import Link from 'next/link';

interface Post {
  id: number;
  title: string;
  content: string;
  authorId: number;
  likes: number[];
  dislikes: number[];
  status: string;
  createdAt: string;
  author?: {
    name: string;
  };
}

interface PostCardProps {
  post: Post;
}

export default function PostCard({ post }: PostCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden transition-transform duration-300 hover:shadow-lg hover:-translate-y-1">
      <div className="p-6">
        <h2 className="text-xl font-bold mb-2">
          <Link href={`/post/${post.id}`} className="text-primary hover:underline">
            {post.title}
          </Link>
        </h2>
        <p className="text-gray-600 mb-4">By {post.author?.name}</p>
        <p className="text-gray-700 mb-4 line-clamp-3">{post.content}</p>
        <div className="flex justify-between items-center">
          <div className="flex space-x-2">
            <span className="bg-gray-100 text-gray-800 text-xs font-semibold px-2.5 py-0.5 rounded">
              {post.likes.length} Likes
            </span>
            <span className="bg-gray-100 text-gray-800 text-xs font-semibold px-2.5 py-0.5 rounded">
              {post.dislikes.length} Dislikes
            </span>
          </div>
          <Link
            href={`/post/${post.id}`}
            className="text-primary hover:underline text-sm font-medium"
          >
            Read More
          </Link>
        </div>
      </div>
    </div>
  );
}