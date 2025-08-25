'use client';

import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import { useAuth } from '@/context/AuthContext';
import axios from 'axios';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  phone?: string;
}

interface Post {
  id: number;
  title: string;
  authorId: number;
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
  post?: {
    title: string;
  };
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('users');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [usersRes, postsRes, commentsRes] = await Promise.all([
          axios.get(`${process.env.NEXT_PUBLIC_API_URL}/users`),
          axios.get(`${process.env.NEXT_PUBLIC_API_URL}/posts`),
          axios.get(`${process.env.NEXT_PUBLIC_API_URL}/comments`),
        ]);

        setUsers(usersRes.data);
        setPosts(postsRes.data);
        setComments(commentsRes.data);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    
    if (user && user.role === 'admin') {
      fetchData();
    }
  }, [user]);

  const handleSuspendUser = async (userId: number) => {
    try {
      await axios.patch(`${process.env.NEXT_PUBLIC_API_URL}/users/${userId}`, {
        role: 'suspended',
      });
      
      // Refresh users
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/users`);
      setUsers(response.data);
    } catch (error) {
      console.error('Error suspending user:', error);
    }
  };

  const handleActivateUser = async (userId: number) => {
    try {
      await axios.patch(`${process.env.NEXT_PUBLIC_API_URL}/users/${userId}`, {
        role: 'user',
      });
      
      // Refresh users
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/users`);
      setUsers(response.data);
    } catch (error) {
      console.error('Error activating user:', error);
    }
  };

  const handleDeleteUser = async (userId: number) => {
    if (confirm('Are you sure you want to delete this user?')) {
      try {
        await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/users/${userId}`);
        
        // Refresh users
        const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/users`);
        setUsers(response.data);
      } catch (error) {
        console.error('Error deleting user:', error);
      }
    }
  };

  const handleSuspendPost = async (postId: number) => {
    try {
      await axios.patch(`${process.env.NEXT_PUBLIC_API_URL}/posts/${postId}`, {
        status: 'suspended',
      });
      
      // Refresh posts
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/posts`);
      setPosts(response.data);
    } catch (error) {
      console.error('Error suspending post:', error);
    }
  };

  const handlePublishPost = async (postId: number) => {
    try {
      await axios.patch(`${process.env.NEXT_PUBLIC_API_URL}/posts/${postId}`, {
        status: 'published',
      });
      
      // Refresh posts
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/posts`);
      setPosts(response.data);
    } catch (error) {
      console.error('Error publishing post:', error);
    }
  };

  const handleDeletePost = async (postId: number) => {
    if (confirm('Are you sure you want to delete this post?')) {
      try {
        await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/posts/${postId}`);
        
        // Refresh posts
        const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/posts`);
        setPosts(response.data);
      } catch (error) {
        console.error('Error deleting post:', error);
      }
    }
  };

  const handleSuspendComment = async (commentId: number) => {
    try {
      await axios.patch(`${process.env.NEXT_PUBLIC_API_URL}/comments/${commentId}`, {
        status: 'suspended',
      });
      
      // Refresh comments
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/comments`);
      setComments(response.data);
    } catch (error) {
      console.error('Error suspending comment:', error);
    }
  };

  const handlePublishComment = async (commentId: number) => {
    try {
      await axios.patch(`${process.env.NEXT_PUBLIC_API_URL}/comments/${commentId}`, {
        status: 'published',
      });
      
      // Refresh comments
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/comments`);
      setComments(response.data);
    } catch (error) {
      console.error('Error publishing comment:', error);
    }
  };

  const handleDeleteComment = async (commentId: number) => {
    if (confirm('Are you sure you want to delete this comment?')) {
      try {
        await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/comments/${commentId}`);
        
        // Refresh comments
        const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/comments`);
        setComments(response.data);
      } catch (error) {
        console.error('Error deleting comment:', error);
      }
    }
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container mx-auto px-4 py-12">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
            <p className="text-gray-600 mb-6">You don't have permission to access the admin dashboard.</p>
            <a
              href="/"
              className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-blue-600"
            >
              Back to Home
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Admin Dashboard</h1>
          
          <div className="bg-white rounded-lg shadow-md mb-8">
            <div className="border-b border-gray-200">
              <nav className="flex -mb-px">
                <button
                  onClick={() => setActiveTab('users')}
                  className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                    activeTab === 'users'
                      ? 'border-primary text-primary'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  Users ({users.length})
                </button>
                <button
                  onClick={() => setActiveTab('posts')}
                  className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                    activeTab === 'posts'
                      ? 'border-primary text-primary'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  Posts ({posts.length})
                </button>
                <button
                  onClick={() => setActiveTab('comments')}
                  className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                    activeTab === 'comments'
                      ? 'border-primary text-primary'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  Comments ({comments.length})
                </button>
              </nav>
            </div>
            
            <div className="p-6">
              {loading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
                </div>
              ) : activeTab === 'users' ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Name
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Email
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Role
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {users.map((userItem) => (
                        <tr key={userItem.id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{userItem.name}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-500">{userItem.email}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span
                              className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                userItem.role === 'admin'
                                  ? 'bg-purple-100 text-purple-800'
                                  : userItem.role === 'suspended'
                                  ? 'bg-red-100 text-red-800'
                                  : 'bg-green-100 text-green-800'
                              }`}
                            >
                              {userItem.role}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            {userItem.role !== 'admin' && userItem.role !== 'suspended' && (
                              <button
                                onClick={() => handleSuspendUser(userItem.id)}
                                className="text-yellow-600 hover:text-yellow-900 mr-3"
                              >
                                Suspend
                              </button>
                            )}
                            {userItem.role === 'suspended' && (
                              <button
                                onClick={() => handleActivateUser(userItem.id)}
                                className="text-green-600 hover:text-green-900 mr-3"
                              >
                                Activate
                              </button>
                            )}
                            {userItem.role !== 'admin' && (
                              <button
                                onClick={() => handleDeleteUser(userItem.id)}
                                className="text-red-600 hover:text-red-900"
                              >
                                Delete
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : activeTab === 'posts' ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Title
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Author
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {posts.map((post) => (
                        <tr key={post.id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{post.title}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-500">{post.author?.name}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span
                              className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                post.status === 'published'
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {post.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            {post.status === 'published' ? (
                              <button
                                onClick={() => handleSuspendPost(post.id)}
                                className="text-yellow-600 hover:text-yellow-900 mr-3"
                              >
                                Suspend
                              </button>
                            ) : (
                              <button
                                onClick={() => handlePublishPost(post.id)}
                                className="text-green-600 hover:text-green-900 mr-3"
                              >
                                Publish
                              </button>
                            )}
                            <button
                              onClick={() => handleDeletePost(post.id)}
                              className="text-red-600 hover:text-red-900"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Comment
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Author
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Post
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {comments.map((comment) => (
                        <tr key={comment.id}>
                          <td className="px-6 py-4">
                            <div className="text-sm text-gray-900 max-w-xs truncate">
                              {comment.content}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-500">{comment.author?.name}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-500">{comment.post?.title}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span
                              className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                comment.status === 'published'
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {comment.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            {comment.status === 'published' ? (
                              <button
                                onClick={() => handleSuspendComment(comment.id)}
                                className="text-yellow-600 hover:text-yellow-900 mr-3"
                              >
                                Suspend
                              </button>
                            ) : (
                              <button
                                onClick={() => handlePublishComment(comment.id)}
                                className="text-green-600 hover:text-green-900 mr-3"
                              >
                                Publish
                              </button>
                            )}
                            <button
                              onClick={() => handleDeleteComment(comment.id)}
                              className="text-red-600 hover:text-red-900"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}