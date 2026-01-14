const express = require("express");
const fs = require("fs");

const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");

const app = express();

app.use(express.json());
app.use(cookieParser());

// Secret key for JWT
const SECRET_KEY = "mysecretkey";

// --- Helper function to authenticate user ---
function authenticate(username, password) {
  const users = JSON.parse(fs.readFileSync("user.json", "utf-8"));
  return users.find((u) => u.username === username && u.password === password);
}

// --- Login Route ---
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  const user = authenticate(username, password);

  if (!user) {
    return res.status(401).send("Invalid username or password!");
  }

  // Add login timestamp to payload
  const payload = {
    username: user.username,
    role: user.role,
    loginTime: new Date(),
  };

  // Generate JWT
  const token = jwt.sign(payload,SECRET_KEY,{expiresIn:"30m"})

  // Store JWT in cookie
  res.cookie("token", token, { httpOnly: true });

  // Redirect based on role
  if (user.role === "admin") {
    res.send("Login successful! Redirect to /adminhome");
  } else {
    res.send("Login successful! Redirect to /userhome");
  }
});

// --- Middleware to verify JWT ---
function verifyJWT(req, res, next) {
  const token=req.cookies.token
  if (!token) return res.status(401).send("Unauthorized");

  try {
    const decoded = jwt.verify(token,SECRET_KEY);
    req.user = decoded;
    next()
  } catch (err) {
    return res.status(401).send("Invalid or expired token!");
  }

}

// --- Middleware to check admin role ---
function isAdmin(req,res,next){
 if (req.user.role !== "admin") return res.status(403).send("Access denied! Admins only.");
 next()
}

// --- Middleware to check user role ---
function isUser(req, res, next) {
  if (req.user.role !== "user") return res.status(403).send("Access denied! Users only.");
  next();
}

// --- Admin Page ---
app.get("/adminhome", verifyJWT, isAdmin, (req, res) => {
  res.send(`Welcome Admin: ${req.user.username}`);
});

// --- User Page ---
app.get("/userhome", verifyJWT, isUser, (req, res) => {
  res.send(`Welcome User: ${req.user.username}`);
});

// --- Logout Route ---
app.get("/logout", (req, res) => {
  res.clearCookie("token");
  res.send("Logged out successfully!");
});

// --- Start Server ---
app.listen(3000, () => console.log("Server running on http://localhost:3000"));
