```javascript
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();

app.use(express.json({ limit: "1mb" }));

const PORT = 3000;
const SECRET = process.env.JWT_SECRET;

if (!process.env.MONGODB_URI || !SECRET) {
    console.error("Set MONGODB_URI and JWT_SECRET first.");
    process.exit(1);
}

// ================= DATABASE =================

mongoose.connect(process.env.MONGODB_URI)
.then(() => console.log("MongoDB Connected"))
.catch(err => console.error(err));

// ================= USER MODEL =================

const User = mongoose.model("User", new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true }
}, { timestamps: true }));

// ================= BLOG MODEL =================

const Blog = mongoose.model("Blog", new mongoose.Schema({

    title: {
        type: String,
        required: true,
        trim: true
    },

    description: {
        type: String,
        required: true
    },

    category: {
        type: String,
        default: "General"
    },

    image: {
        type: String,
        default: ""
    },

    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }

}, { timestamps: true }));

// ================= AUTHENTICATION =================

function auth(req, res, next) {

    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
        return res.status(401).json({ message: "Please login first" });
    }

    try {
        req.user = jwt.verify(token, SECRET);
        next();
    } catch {
        res.status(403).json({ message: "Invalid token" });
    }
}

// ================= FRONTEND =================

app.get("/", (req, res) => {

res.send(`<!DOCTYPE html>
<html lang="en">
<head>

<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">

<title>BlogSpace - CRUD Application</title>

<style>

* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
    font-family: Arial, sans-serif;
}

body {
    background: #f4f5fa;
    color: #24243e;
}

nav {
    background: #24243e;
    color: white;
    padding: 20px 7%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 12px;
}

.logo {
    font-size: 26px;
    font-weight: bold;
}

nav button {
    background: transparent;
    color: white;
    border: none;
    margin: 8px;
    cursor: pointer;
}

.container {
    width: 85%;
    margin: 35px auto;
}

.hero {
    background: linear-gradient(120deg, #24243e, #6262a2);
    color: white;
    padding: 65px 20px;
    text-align: center;
    border-radius: 15px;
}

.hero h1 {
    font-size: 36px;
    margin-bottom: 15px;
}

.hero p {
    margin-bottom: 22px;
}

.btn {
    background: #ffb347;
    border: none;
    padding: 12px 22px;
    border-radius: 6px;
    cursor: pointer;
    font-weight: bold;
}

.search-area {
    display: flex;
    gap: 12px;
    margin: 30px 0;
    flex-wrap: wrap;
}

.search-area input,
.search-area select {
    padding: 12px;
    border: 1px solid #ddd;
    border-radius: 6px;
}

.search-area input {
    flex: 1;
    min-width: 180px;
}

.grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 22px;
}

.card {
    background: white;
    padding: 20px;
    border-radius: 12px;
    box-shadow: 0 3px 12px #0001;
}

.card img {
    width: 100%;
    height: 160px;
    object-fit: cover;
    border-radius: 8px;
    margin-bottom: 15px;
}

.card h3 {
    margin-bottom: 12px;
}

.card p {
    color: #666;
    line-height: 1.6;
    overflow-wrap: anywhere;
}

.card small {
    display: block;
    margin-top: 10px;
}

.card button {
    margin-top: 15px;
    margin-right: 5px;
}

.form-box {
    background: white;
    max-width: 480px;
    margin: 45px auto;
    padding: 30px;
    border-radius: 12px;
    box-shadow: 0 3px 15px #0001;
}

.form-box h2 {
    text-align: center;
    margin-bottom: 20px;
}

input, textarea, select {
    width: 100%;
    padding: 13px;
    margin: 10px 0;
    border: 1px solid #ddd;
    border-radius: 6px;
}

textarea {
    height: 150px;
    resize: vertical;
}

.form-box button {
    width: 100%;
    margin-top: 12px;
}

.hidden {
    display: none !important;
}

.read {
    background: #24243e;
    color: white;
    border: none;
    padding: 10px;
    border-radius: 5px;
    cursor: pointer;
}

.edit {
    background: #3498db;
    color: white;
    border: none;
    padding: 10px;
    border-radius: 5px;
    cursor: pointer;
}

.delete {
    background: #e74c3c;
    color: white;
    border: none;
    padding: 10px;
    border-radius: 5px;
    cursor: pointer;
}

.back {
    margin-bottom: 20px;
}

footer {
    background: #24243e;
    color: white;
    text-align: center;
    padding: 25px;
    margin-top: 60px;
}

@media(max-width:600px) {

    .container {
        width: 92%;
    }

    .hero h1 {
        font-size: 27px;
    }

    nav {
        justify-content: center;
    }

}

</style>
</head>

<body>

<nav>

    <div class="logo">BlogSpace.</div>

    <div>
        <button onclick="showPage('home')">Home</button>
        <button onclick="showPage('login')">Login</button>
        <button onclick="showPage('register')">Register</button>
        <button onclick="showPage('dashboard')">Dashboard</button>
        <button onclick="showPage('create')">Create Blog</button>
        <button onclick="logout()">Logout</button>
    </div>

</nav>

<!-- HOME -->

<section id="home">

<div class="container">

    <div class="hero">

        <h1>Share Your Stories With The World</h1>

        <p>Discover ideas, explore stories and express yourself.</p>

        <button class="btn" onclick="showPage('create')">
            Start Writing
        </button>

    </div>

    <h2 style="margin-top:30px">Explore Blogs</h2>

    <div class="search-area">

        <input id="search"
        placeholder="Search blogs..."
        oninput="loadBlogs()">

        <select id="categoryFilter" onchange="loadBlogs()">
            <option value="">All Categories</option>
            <option>Technology</option>
            <option>Education</option>
            <option>Lifestyle</option>
            <option>Travel</option>
            <option>Food</option>
            <option>General</option>
        </select>

    </div>

    <div class="grid" id="homeBlogs"></div>

</div>

</section>

<!-- REGISTER -->

<section id="register" class="hidden">

<div class="form-box">

    <h2>Create Account</h2>

    <form id="registerForm">

        <input id="regName" placeholder="Full Name" required>

        <input id="regEmail" type="email"
        placeholder="Email Address" required>

        <input id="regPassword" type="password"
        placeholder="Password" minlength="6" required>

        <button class="btn">Register</button>

    </form>

</div>

</section>

<!-- LOGIN -->

<section id="login" class="hidden">

<div class="form-box">

    <h2>Welcome Back!</h2>

    <form id="loginForm">

        <input id="loginEmail" type="email"
        placeholder="Email Address" required>

        <input id="loginPassword" type="password"
        placeholder="Password" required>

        <button class="btn">Login</button>

    </form>

</div>

</section>

<!-- DASHBOARD -->

<section id="dashboard" class="hidden">

<div class="container">

    <h2>My Dashboard</h2>

    <h3 style="margin:25px 0">My Published Blogs</h3>

    <div class="grid" id="myBlogs"></div>

</div>

</section>

<!-- CREATE / UPDATE BLOG -->

<section id="create" class="hidden">

<div class="form-box">

    <h2 id="formTitle">Create New Blog</h2>

    <form id="blogForm">

        <input id="blogTitle"
        placeholder="Blog Title" required>

        <input id="blogImage"
        placeholder="Image URL (optional)">

        <select id="blogCategory" required>
            <option value="">Select Category</option>
            <option>Technology</option>
            <option>Education</option>
            <option>Lifestyle</option>
            <option>Travel</option>
            <option>Food</option>
            <option>General</option>
        </select>

        <textarea id="blogDescription"
        placeholder="Write your blog..."
        required></textarea>

        <button class="btn" id="submitButton">
            Publish Blog
        </button>

        <button type="button" class="delete hidden"
        id="cancelEdit" onclick="cancelEdit()">
            Cancel Edit
        </button>

    </form>

</div>

</section>

<!-- BLOG DETAILS -->

<section id="details" class="hidden">

<div class="container">

    <button class="btn back" onclick="showPage('home')">
        Back to Home
    </button>

    <div class="card" id="blogDetails"></div>

</div>

</section>

<footer>
    <p>© 2026 BlogSpace. All Rights Reserved.</p>
    <p>Share Your Ideas. Inspire The World.</p>
</footer>

<script>

let token = localStorage.getItem("token") || "";
let editingId = null;

const $ = id => document.getElementById(id);

// API FUNCTION

async function api(url, method = "GET", body = null) {

    const options = {
        method,
        headers: {
            "Content-Type": "application/json"
        }
    };

    if (token) {
        options.headers.Authorization = "Bearer " + token;
    }

    if (body) {
        options.body = JSON.stringify(body);
