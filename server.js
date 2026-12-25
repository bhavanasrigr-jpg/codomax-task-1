```javascript
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();

app.use(express.json());

const PORT = 3000;
const SECRET = process.env.JWT_SECRET;

if (!process.env.MONGODB_URI || !SECRET) {
    console.error("Set MONGODB_URI and JWT_SECRET environment variables.");
    process.exit(1);
}

// ================= DATABASE CONNECTION =================

mongoose.connect(process.env.MONGODB_URI)
.then(() => console.log("MongoDB Connected Successfully!"))
.catch(err => console.error("Database Error:", err));

// ================= USER MODEL =================

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: true
    }

}, { timestamps: true });

const User = mongoose.model("User", userSchema);

// ================= BLOG MODEL =================

const blogSchema = new mongoose.Schema({

    title: {
        type: String,
        required: true,
        trim: true
    },

    description: {
        type: String,
        required: true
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

}, { timestamps: true });

const Blog = mongoose.model("Blog", blogSchema);

// ================= AUTHENTICATION =================

function authenticate(req, res, next) {

    const header = req.headers.authorization;

    const token = header && header.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            message: "Please login first"
        });
    }

    try {

        req.user = jwt.verify(token, SECRET);

        next();

    } catch {

        res.status(403).json({
            message: "Invalid or expired token"
        });

    }
}

// ================= FRONTEND =================

app.get("/", (req, res) => {

res.send(`<!DOCTYPE html>
<html lang="en">

<head>

<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">

<title>BlogSpace</title>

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
    border: none;
    color: white;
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

.grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 22px;
}

.section-title {
    margin: 35px 0 20px;
}

.card {
    background: white;
    padding: 20px;
    border-radius: 12px;
    box-shadow: 0 3px 12px #0001;
}

.card img {
    width: 100%;
    height: 170px;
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
}

.card button {
    margin-top: 15px;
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
    height: 150px;
    resize: vertical;
}

.form-box button {
    width: 100%;
    margin-top: 10px;
}

.hidden {
    display: none !important;
}

.delete {
    background: #e74c3c;
    color: white;
    border: none;
    padding: 10px;
    border-radius: 5px;
    cursor: pointer;
}

.read
