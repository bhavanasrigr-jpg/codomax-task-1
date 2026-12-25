const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const fs = require("fs");

const app = express();
const PORT = 3000;
const SECRET = process.env.JWT_SECRET || "change_this_demo_secret";

app.use(express.json());

const DB = "database.json";

if (!fs.existsSync(DB)) {
    fs.writeFileSync(DB, JSON.stringify({
        users: [],
        blogs: []
    }, null, 2));
}

function readDB() {
    return JSON.parse(fs.readFileSync(DB, "utf8"));
}

function saveDB(data) {
    fs.writeFileSync(DB, JSON.stringify(data, null, 2));
}

// AUTHENTICATION MIDDLEWARE
function authenticate(req, res, next) {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
        return res.status(401).json({ message: "Please login first" });
    }

    try {
        req.user = jwt.verify(token, SECRET);
        next();
    } catch {
        res.status(403).json({ message: "Invalid or expired token" });
    }
}

// FRONTEND
app.get("/", (req, res) => {
    res.send(`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>BlogSpace</title>

<style>
* {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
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
    gap: 15px;
}

.logo {
    font-size: 26px;
    font-weight: bold;
}

nav button {
    background: none;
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
    padding: 75px 20px;
    text-align: center;
    border-radius: 15px;
}

.hero h1 {
    font-size: 38px;
    margin-bottom: 15px;
}

.hero p {
    margin-bottom: 25px;
}

.btn {
    background: #ffb347;
    border: none;
    padding: 12px 22px;
    border-radius: 6px;
    cursor: pointer;
    font-weight: bold;
}

.section-title {
    margin: 35px 0 20px;
}

.grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 20px;
}

.card {
    background: white;
    padding: 22px;
    border-radius: 12px;
    box-shadow: 0 3px 12px #0001;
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
    margin-top: 12px;
}

.form-box {
    background: white;
    max-width: 430px;
    margin: 55px auto;
    padding: 30px;
    border-radius: 12px;
    box-shadow: 0 3px 15px #0001;
}

.form-box h2 {
    text-align: center;
    margin-bottom: 20px;
}

input, textarea {
    width: 100%;
    padding: 13px;
    margin: 10px 0;
    border: 1px solid #ddd;
    border-radius: 6px;
}

textarea {
    height: 140px;
}

.form-box .btn {
    width: 100%;
    margin-top: 10px;
}

.hidden {
    display: none;
}

.delete {
    background: #e74c3c;
    color: white;
    padding: 9px 13px;
    border: none;
    margin-top: 15px;
    cursor: pointer;
    border-radius: 5px;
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

<section id="home">
<div class="container">

    <div class="hero">
        <h1>Share Your Stories With The World</h1>
        <p>Discover ideas, explore stories and express yourself.</p>
        <button class="btn" onclick="showPage('create')">
            Start Writing
        </button>
    </div>

    <h2 class="section-title">Latest Blogs</h2>
    <div class="grid" id="homeBlogs"></div>

</div>
</section>

<section id="login" class="hidden">
<div class="form-box">
    <h2>Welcome Back!</h2>

    <form id="loginForm">
        <input type="email" id="loginEmail"
               placeholder="Email Address" required>

        <input type="password" id="loginPassword"
               placeholder="Password" required>

        <button class="btn">Login</button>
    </form>
</div>
</section>

<section id="register" class="hidden">
<div class="form-box">
    <h2>Create Account</h2>

    <form id="registerForm">
        <input type="text" id="regName"
               placeholder="Full Name" required>

        <input type="email" id="regEmail"
               placeholder="Email Address" required>

        <input type="password" id="regPassword"
               placeholder="Password (minimum 6 characters)"
               minlength="6" required>

        <button class="btn">Register</button>
    </form>
</div>
</section>

<section id="dashboard" class="hidden">
<div class="container">

    <h2>My Dashboard</h2>

    <h3 class="section-title">My Published Blogs</h3>

    <div class="grid" id="myBlogs"></div>

</div>
</section>

<section id="create" class="hidden">
<div class="form-box">
    <h2>Create New Blog</h2>

    <form id="blogForm">
        <input type="text" id="blogTitle"
               placeholder="Blog Title" required>

        <input type="text" id="blogImage"
               placeholder="Image URL (optional)">

        <textarea id="blogDescription"
                  placeholder="Write your blog..."
                  required></textarea>

        <button class="btn">Publish Blog</button>
    </form>
</div>
</section>

<footer>
    <p>© 2026 BlogSpace. All Rights Reserved.</p>
    <p>Share Your Ideas. Inspire The World.</p>
</footer>

<script>
let token = localStorage.getItem("token") || "";

function showPage(page) {
    document.querySelectorAll("body > section").forEach(section => {
        section.classList.add("hidden");
    });

    document.getElementById(page).classList.remove("hidden");

    if (page === "home") loadBlogs();
    if (page === "dashboard") loadMyBlogs();
}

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

    if (body) options.body = JSON.stringify(body);

    const response = await fetch(url, options);
    const data = await response.json();

    if (!response.ok) throw new Error(data.message);

    return data;
}

// REGISTER
document.getElementById("registerForm").onsubmit = async e => {
    e.preventDefault();

    try {
        const data = await api("/api/register", "POST", {
            name: document.getElementById("regName").value,
            email: document.getElementById("regEmail").value,
            password: document.getElementById("regPassword").value
        });

        localStorage.setItem("token", data.token);
        showPage("dashboard");
    } catch (error) {
        alert(error.message);
    }
};
