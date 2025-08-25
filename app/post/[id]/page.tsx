'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/Header';
import { useAuth } from '@/context/AuthContext';
import axios from 'axios';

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

interface Comment {
  id: number;
  content: string;
  authorId: number;
  postId: number;
  status: string;
  createdAt: string;
  author?: {
    name: string;
  };
}

export default function PostPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [commentLoading, setCommentLoading] = useState(false);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/posts/${params.id}`);
        const postData = response.data;
        
        // Fetch author details
        const authorResponse = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/users/${postData.authorId}`);
        setPost({ ...postData, author: authorResponse.data });
      } catch (error) {
        console.error('Error fetching post:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchPost();
  }, [params.id]);

  useEffect(() => {
    const fetchComments = async () => {
      try {
        const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/comments?postId=${params.id}`);
        const commentsData = response.data;
        
        // Fetch author details for each comment
        const commentsWithAuthors = await Promise.all(
          commentsData.map(async (comment: Comment) => {
            const authorResponse = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/users/${comment.authorId}`);
            return { ...comment, author: authorResponse.data };
          })
        );
        
        setComments(commentsWithAuthors);
      } catch (error) {
        console.error('Error fetching comments:', error);
      }
    };
    
    fetchComments();
  }, [params.id]);

  const handleLike = async () => {
    if (!user || !post) return;
    
    try {
      const updatedLikes = post.likes.includes(user.id)
        ? post.likes.filter(id => id !== user.id)
        : [...post.likes, user.id];
      
      // Remove from dislikes if present
      const updatedDislikes = post.dislikes.filter(id => id !== user.id);
      
      await axios.patch(`${process.env.NEXT_PUBLIC_API_URL}/posts/${post.id}`, {
        likes: updatedLikes,
        dislikes: updatedDislikes,
      });
      
      setPost({ ...post, likes: updatedLikes, dislikes: updatedDislikes });
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  const handleDislike = async () => {
    if (!user || !post) return;
    
    try {
      const updatedDislikes = post.dislikes.includes(user.id)
        ? post.dislikes.filter(id => id !== user.id)
        : [...post.dislikes, user.id];
      
      // Remove from likes if present
      const updatedLikes = post.likes.filter(id => id !== user.id);
      
      await axios.patch(`${process.env.NEXT_PUBLIC_API_URL}/posts/${post.id}`, {
        likes: updatedLikes,
        dislikes: updatedDislikes,
      });
      
      setPost({ ...post, likes: updatedLikes, dislikes: updatedDislikes });
    } catch (error) {
      console.error('Error disliking post:', error);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newComment.trim()) return;
    
    setCommentLoading(true);
    
    try {
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/comments`, {
        content: newComment,
        authorId: user.id,
        postId: params.id,
        status: 'published',
        createdAt: new Date().toISOString(),
      });
      
      setNewComment('');
      
      // Refresh comments
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/comments?postId=${params.id}`);
      const commentsData = response.data;
      
      const commentsWithAuthors = await Promise.all(
        commentsData.map(async (comment: Comment) => {
          const authorResponse = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/users/${comment.authorId}`);
          return { ...comment, author: authorResponse.data };
        })
      );
      
      setComments(commentsWithAuthors);
    } catch (error) {
      console.error('Error adding comment:', error);
    } finally {
      setCommentLoading(false);
    }
  };

  const handleDeleteComment = async (commentId: number) => {
    if (!user) return;
    
    try {
      await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/comments/${commentId}`);
      
      // Refresh comments
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/comments?postId=${params.id}`);
      const commentsData = response.data;
      
      const commentsWithAuthors = await Promise.all(
        commentsData.map(async (comment: Comment) => {
          const authorResponse = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/users/${comment.authorId}`);
          return { ...comment, author: authorResponse.data };
        })
      );
      
      setComments(commentsWithAuthors);
    } catch (error) {
      console.error('Error deleting comment:', error);
    }
  };

  const handleDeletePost = async () => {
    if (!user || !post) return;
    
    if (confirm('Are you sure you want to delete this post?')) {
      try {
        await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/posts/${post.id}`);
        router.push('/');
      } catch (error) {
        console.error('Error deleting post:', error);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container mx-auto px-4 py-12 flex justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container mx-auto px-4 py-12">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Post Not Found</h1>
            <p className="text-gray-600 mb-6">The post you're looking for doesn't exist.</p>
            <Link
              href="/"
              className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-blue-600"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">{post.title}</h1>
            
            <div className="flex justify-between items-center mb-6">
              <div>
                <p className="text-gray-600">
                  By {post.author?.name} •{' '}
                  {new Date(post.createdAt).toLocaleDateString()}
                </p>
              </div>
              
              {user && (user.id === post.authorId || user.role === 'admin') && (
                <div className="flex space-x-2">
                  <button
                    onClick={handleDeletePost}
                    className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
            
            <div className="prose max-w-none mb-8">
              <p className="text-gray-700 whitespace-pre-line">{post.content}</p>
            </div>
            
            {user && (
              <div className="flex space-x-4 mb-6">
                <button
                  onClick={handleLike}
                  className={`flex items-center space-x-1 px-3 py-1 rounded-lg ${
                    post.likes.includes(user.id)
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <span>👍</span>
                  <span>{post.likes.length}</span>
                </button>
                
                <button
                  onClick={handleDislike}
                  className={`flex items-center space-x-1 px-3 py-1 rounded-lg ${
                    post.dislikes.includes(user.id)
                      ? 'bg-red-100 text-red-700'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <span>👎</span>
                  <span>{post.dislikes.length}</span>
                </button>
              </div>
            )}
          </div>
          
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Comments ({comments.length})
            </h2>
            
            {user ? (
              <form onSubmit={handleAddComment} className="mb-8">
                <div className="mb-4">
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 text-gray-700 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="Your comment..."
                    required
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={commentLoading}
                    className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-blue-600 disabled:opacity-50"
                  >
                    {commentLoading ? 'Posting...' : 'Post Comment'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
                <div className="flex">
                  <div className="ml-3">
                    <p className="text-sm text-yellow-700">
                      You need to{' '}
                      <Link href="/auth/login" className="font-medium underline text-yellow-700 hover:text-yellow-600">
                        sign in
                      </Link>{' '}
                      to post a comment.
                    </p>
                  </div>
                </div>
              </div>
            )}
            
            <div className="space-y-6">
              {comments.map((comment) => (
                <div key={comment.id} className="border-b border-gray-200 pb-6 last:border-0">
                  <div className="flex justify-between mb-2">
                    <h3 className="font-medium text-gray-900">{comment.author?.name}</h3>
                    <span className="text-sm text-gray-500">
                      {new Date(comment.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-gray-700 mb-4">{comment.content}</p>
                  
                  {user && (user.id === comment.authorId || user.role === 'admin') && (
                    <button
                      onClick={() => handleDeleteComment(comment.id)}
                      className="text-red-500 hover:text-red-700 text-sm"
                    >
                      Delete
                    </button>
                  )}
                </div>
              ))}
              
              {comments.length === 0 && (
                <p className="text-gray-600 text-center py-4">No comments yet. Be the first to comment!</p>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}