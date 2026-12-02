"use client";

import { formatDate } from '@/lib/format';
import LikeButton from './like-icon';
import { toggleLike } from '@/app/new-post/actions';
import { useOptimistic } from 'react';

function Post({ post, action }) {

  const handleLike = async () => {
    action(post.id);
    await toggleLike(post.id);
  }

  return (
    <article className="post">
      <div className="post-image">
        <img src={post.image} alt={post.title} />
      </div>
      <div className="post-content">
        <header>
          <div>
            <h2>{post.title}</h2>
            <p>
              Shared by {post.userFirstName} on{' '}
              <time dateTime={post.createdAt}>
                {formatDate(post.createdAt)}
              </time>
            </p>
          </div>
          <div>
            <form action={handleLike}
              className={post.isLiked ? 'liked' : ''}>
              <LikeButton />
            </form>
          </div>
        </header>
        <p>{post.content}</p>
      </div>
    </article>
  );
}

export default function Posts({ posts }) {

  const [optimisticPosts, setOptimisticPosts] = useOptimistic(posts, (currentPosts, postId) => {
    const postIndex = currentPosts.findIndex((post) => post.id === postId);
    if (postIndex === -1) {
      return currentPosts;
    }

    const updatedPosts = [...currentPosts];
    const post = updatedPosts[postIndex];
    const isLiked = !post.isLiked;
    const likesCount = isLiked ? post.likesCount + 1 : post.likesCount - 1;

    updatedPosts[postIndex] = { ...post, isLiked, likesCount };
    return updatedPosts;
  });

  if (!optimisticPosts || optimisticPosts.length === 0) {
    return <p>There are no posts yet. Maybe start sharing some?</p>;
  }

  return (
    <ul className="posts">
      {optimisticPosts.map((post) => (
        <li key={post.id}>
          <Post post={post} action={setOptimisticPosts} />
        </li>
      ))}
    </ul>
  );
}
