# Inkwell — Full-Stack MERN Blog Platform

A complete full-stack **MERN (MongoDB, Express, React, Node.js)** blogging platform inspired by [Building a Full-Stack MERN Blog Application from Scratch](https://www.youtube.com/watch?v=zuye-dYSkS0), featuring authentication, full blog post CRUD, cover image uploads, search & category filtering, and interactive comments.

## Features
- **Authentication & Sessions**: User registration, login, logout, and persistent session refetch using `bcryptjs`, JWT, and `httpOnly` cookies.
- **Blog Posts CRUD**: Create, read, update, and delete blog posts with category tags and cover artwork.
- **Image Uploads**: Multer-powered `POST /api/upload` endpoint serving uploaded images from `/images`, plus built-in SVG editorial covers.
- **Interactive Comments**: Add, edit, and delete comments on blog posts with live comment counts.
- **Search & Discovery**: Search across titles, descriptions, authors, and tags, plus filter by category.
- **Zero-Config MongoDB**: Connects to `MONGO_URI` when provided or starts an automatic in-memory MongoDB instance with seeded demo users, posts, and comments.

## Quick Start

```bash
npm install
npm run install:all
npm start
```

- **Frontend**: http://localhost:5175
- **Backend API**: http://localhost:5055
- **Demo Account**: `alex@inkwell.dev` / `password123`
