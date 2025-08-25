'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import PostCard from '@/components/PostCard';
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

export default function Home() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/posts`);
        const postsData = response.data;
        
        // Fetch author details for each post
        const postsWithAuthors = await Promise.all(
          postsData.map(async (post: Post) => {
            const authorResponse = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/users/${post.authorId}`);
            return { ...post, author: authorResponse.data };
          })
        );
        
        setPosts(postsWithAuthors);
      } catch (error) {
        console.error('Error fetching posts:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchPosts();
  }, []);

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      // Re-fetch all posts when search is cleared
      const fetchPosts = async () => {
        try {
          const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/posts`);
          const postsData = response.data;
          
          const postsWithAuthors = await Promise.all(
            postsData.map(async (post: Post) => {
              const authorResponse = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/users/${post.authorId}`);
              return { ...post, author: authorResponse.data };
            })
          );
          
          setPosts(postsWithAuthors);
        } catch (error) {
          console.error('Error fetching posts:', error);
        }
      };
      
      fetchPosts();
      return;
    }

    try {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/posts?q=${searchQuery}`);
      const postsData = response.data;
      
      const postsWithAuthors = await Promise.all(
        postsData.map(async (post: Post) => {
          const authorResponse = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/users/${post.authorId}`);
          return { ...post, author: authorResponse.data };
        })
      );
      
      setPosts(postsWithAuthors);
    } catch (error) {
      console.error('Error searching posts:', error);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Welcome to Simple Blog</h1>
          
          <form onSubmit={handleSubmit} className="flex">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search posts..."
              className="flex-grow px-4 py-2 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
            <button
              type="submit"
              className="bg-primary text-white px-6 py-2 rounded-r-lg hover:bg-blue-600"
            >
              Search
            </button>
          </form>
        </div>
        
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-12">
            <h3 className="text-xl font-medium text-gray-900 mb-2">No posts found</h3>
            <p className="text-gray-600">Try adjusting your search or check back later for new content.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}