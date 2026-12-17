import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { createApp } from '../src/app.js';
import { seedDatabase } from '../src/utils/seed.js';

let server;
let baseUrl;

before(async () => {
  await connectDB();
  await seedDatabase();
  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDB();
});

describe('MERN Blog Platform REST API', () => {
  let token = '';
  let userId = '';
  let createdPostId = '';
  let createdCommentId = '';

  it('serves health check and seeded blog posts', async () => {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);

    const postsRes = await fetch(`${baseUrl}/api/posts`);
    assert.equal(postsRes.status, 200);
    const posts = await postsRes.json();
    assert.ok(Array.isArray(posts));
    assert.ok(posts.length >= 4);
    assert.ok(typeof posts[0].commentCount === 'number');
  });

  it('registers a new user, logs in, and refetches profile', async () => {
    const regRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'testwriter',
        email: 'testwriter@inkwell.dev',
        password: 'password123',
      }),
    });
    assert.equal(regRes.status, 201);
    const regBody = await regRes.json();
    assert.equal(regBody.username, 'testwriter');
    assert.equal(regBody.password, undefined);

    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'testwriter@inkwell.dev',
        password: 'password123',
      }),
    });
    assert.equal(loginRes.status, 200);
    const loginBody = await loginRes.json();
    token = loginBody.token;
    userId = loginBody._id;
    assert.ok(token);

    const refetchRes = await fetch(`${baseUrl}/api/auth/refetch`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(refetchRes.status, 200);
    const refetchBody = await refetchRes.json();
    assert.equal(refetchBody._id, userId);
  });

  it('creates, searches, updates, and comments on a blog post', async () => {
    const createRes = await fetch(`${baseUrl}/api/posts/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        title: 'Testing Full-Stack Express APIs',
        desc: 'End-to-end verification of posts and comments.',
        categories: ['Testing', 'Node.js'],
      }),
    });
    assert.equal(createRes.status, 201);
    const post = await createRes.json();
    createdPostId = post._id;
    assert.equal(post.title, 'Testing Full-Stack Express APIs');

    const searchRes = await fetch(
      `${baseUrl}/api/posts?search=${encodeURIComponent('Testing Full-Stack')}`
    );
    const searchPosts = await searchRes.json();
    assert.ok(searchPosts.some((p) => p._id === createdPostId));

    const updateRes = await fetch(`${baseUrl}/api/posts/${createdPostId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        title: 'Testing Full-Stack Express APIs (Updated)',
      }),
    });
    assert.equal(updateRes.status, 200);
    const updatedPost = await updateRes.json();
    assert.equal(updatedPost.title, 'Testing Full-Stack Express APIs (Updated)');

    const commentRes = await fetch(`${baseUrl}/api/comments/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        comment: 'Great walkthrough on API testing!',
        postId: createdPostId,
      }),
    });
    assert.equal(commentRes.status, 201);
    const createdComment = await commentRes.json();
    createdCommentId = createdComment._id;
    assert.equal(createdComment.author, 'testwriter');

    const editCommentRes = await fetch(
      `${baseUrl}/api/comments/${createdCommentId}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          comment: 'Great walkthrough on API testing — edited!',
        }),
      }
    );
    assert.equal(editCommentRes.status, 200);

    const listCommentsRes = await fetch(
      `${baseUrl}/api/comments/post/${createdPostId}`
    );
    const comments = await listCommentsRes.json();
    assert.equal(comments.length, 1);
    assert.equal(comments[0].comment, 'Great walkthrough on API testing — edited!');
  });

  it('deletes comments and blog posts cleanly', async () => {
    const delCommentRes = await fetch(
      `${baseUrl}/api/comments/${createdCommentId}`,
      {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    assert.equal(delCommentRes.status, 200);

    const delPostRes = await fetch(`${baseUrl}/api/posts/${createdPostId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(delPostRes.status, 200);

    const getDeletedRes = await fetch(`${baseUrl}/api/posts/${createdPostId}`);
    assert.equal(getDeletedRes.status, 404);
  });
});
