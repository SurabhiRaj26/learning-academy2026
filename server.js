import express from "express";
import cors from "cors";

const app = express();
const PORT = 8787;

app.use(cors());
app.use(express.json());

const users = [];

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "learning-academy-api" });
});

app.post("/api/auth/register", (req, res) => {
  const { name, email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  const existing = users.find((user) => user.email.toLowerCase() === String(email).toLowerCase());
  if (existing) {
    return res.status(409).json({ error: "Account already exists with this email." });
  }

  const newUser = {
    id: String(Date.now()),
    name: name || String(email).split("@")[0],
    email,
    password,
  };
  users.push(newUser);

  return res.status(201).json({
    user: { id: newUser.id, name: newUser.name, email: newUser.email },
    message: "Registration successful.",
  });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  const user = users.find((entry) => entry.email.toLowerCase() === String(email).toLowerCase());
  if (!user || user.password !== password) {
    return res.status(401).json({ error: "Invalid email or password." });
  }

  return res.json({
    user: { id: user.id, name: user.name, email: user.email },
    message: "Login successful.",
  });
});

app.post("/api/chat", (req, res) => {
  const { message } = req.body || {};
  const cleanMessage = String(message || "").trim().toLowerCase();
  if (!cleanMessage) {
    return res.status(400).json({ error: "Message is required." });
  }

  let reply =
    "I can help you with course planning. Try asking about beginner roadmap, web dev, or AI tracks.";
  if (cleanMessage.includes("python")) {
    reply = "Start with Complete Python Bootcamp, then move to AI & Machine Learning next.";
  } else if (cleanMessage.includes("web")) {
    reply = "A strong path is HTML/CSS, JavaScript Mastery, React JS, then Full Stack Web Development.";
  } else if (cleanMessage.includes("ai")) {
    reply = "For AI, begin with Python basics, then AI & Machine Learning, then Deep Learning projects.";
  }

  return res.json({ reply });
});

app.listen(PORT, () => {
  console.log(`learning academy 2026 API running at http://localhost:${PORT}`);
});
