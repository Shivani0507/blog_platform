# 📝 Inkwell – Blog Platform

A full-stack blogging platform with user authentication, rich post editing, nested comments, likes, and more.

## ✨ Features

- **Authentication** – Register, login, JWT-based sessions
- **Blog Posts** – Create, edit, delete with a rich text editor (React Quill)
- **Cover Images & Tags** – Attach cover images and tag posts
- **Comments** – Nested threaded comments with reply, edit, delete
- **Likes** – Like/unlike posts
- **Search** – Full-text search across all posts
- **User Profiles** – Public profiles with post stats (views, likes, comments)
- **RESTful API** – Clean API with Express.js
- **Database** – SQLite via better-sqlite3 (zero config, file-based)

---

## 🛠 Tech Stack

| Layer    | Technology                         |
|----------|------------------------------------|
| Frontend | React 18, React Router v6, Axios   |
| Editor   | React Quill (rich text)            |
| Styling  | Custom CSS (Playfair Display font) |
| Backend  | Node.js, Express.js                |
| Auth     | JWT + bcryptjs                     |
| Database | SQLite (better-sqlite3)            |

---

## 🚀 Getting Started

### Prerequisites
- **Node.js v18+** (download from https://nodejs.org)

### 1. Install dependencies

```bash
# Install backend deps
cd backend
npm install

# Install frontend deps
cd ../frontend
npm install
```

### 2. Start the backend (Terminal 1)

```bash
cd backend
npm start
```

The API runs on **http://localhost:5000**

### 3. Start the frontend (Terminal 2)

```bash
cd frontend
npm start
```

The app opens at **http://localhost:3000**

---

## 📡 API Reference

### Auth
| Method | Endpoint            | Auth | Description            |
|--------|---------------------|------|------------------------|
| POST   | /api/auth/register  | ❌   | Create account         |
| POST   | /api/auth/login     | ❌   | Login, get JWT token   |
| GET    | /api/auth/me        | ✅   | Get current user       |
| PUT    | /api/auth/me        | ✅   | Update profile         |
| GET    | /api/auth/user/:id  | ❌   | Get public profile     |

### Posts
| Method | Endpoint                | Auth | Description            |
|--------|-------------------------|------|------------------------|
| GET    | /api/posts              | ❌   | List posts (paginated) |
| GET    | /api/posts/:id          | ❌   | Get single post        |
| POST   | /api/posts              | ✅   | Create post            |
| PUT    | /api/posts/:id          | ✅   | Edit post (owner only) |
| DELETE | /api/posts/:id          | ✅   | Delete (owner only)    |
| POST   | /api/posts/:id/like     | ✅   | Toggle like            |
| GET    | /api/posts/author/:uid  | ❌   | Posts by author        |

### Comments
| Method | Endpoint                    | Auth | Description           |
|--------|-----------------------------|------|-----------------------|
| GET    | /api/comments/post/:postId  | ❌   | Get comments for post |
| POST   | /api/comments/post/:postId  | ✅   | Add comment/reply     |
| PUT    | /api/comments/:id           | ✅   | Edit comment          |
| DELETE | /api/comments/:id           | ✅   | Delete comment        |

---

## 📁 Project Structure

```
inkwell-blog-platform/
├── backend/
│   ├── server.js          # Express app entry point
│   ├── db.js              # SQLite setup & init
│   ├── middleware/
│   │   └── auth.js        # JWT middleware
│   └── routes/
│       ├── auth.js        # Auth endpoints
│       ├── posts.js       # Post CRUD + likes
│       └── comments.js    # Comment CRUD
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── App.js         # Router + layout
│       ├── App.css        # All styles
│       ├── context/
│       │   └── AuthContext.js
│       ├── utils/
│       │   └── api.js     # Axios API calls
│       ├── components/
│       │   ├── Navbar.js
│       │   └── PostCard.js
│       └── pages/
│           ├── Home.js
│           ├── Login.js
│           ├── Register.js
│           ├── PostDetail.js
│           ├── CreatePost.js
│           ├── EditPost.js
│           └── Profile.js
└── README.md
```

---

## 🔒 Security Notes

- Passwords hashed with bcrypt (10 rounds)
- JWT tokens expire in 7 days
- SQLite foreign key constraints enforced
- Auth-guarded routes on both frontend and backend

---

## 🎨 Design

**Inkwell** uses an editorial aesthetic:
- **Palette**: Deep navy ink, ivory page, indigo accent (#6366f1)
- **Typography**: Playfair Display (headings) + Inter (body)
- **Signature**: Dark hero with italic serif display — evokes classic print media
