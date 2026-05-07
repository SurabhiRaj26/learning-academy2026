import { useEffect, useMemo, useState } from "react";
import { NavLink, Route, Routes } from "react-router-dom";

const courses = [
  {
    id: "c",
    title: "C Programming for Beginners",
    author: "Dr. John Smith",
    price: "$12.99",
    videoUrl: "https://www.youtube.com/embed/KJgsSFOSQv0",
  },
  {
    id: "cpp",
    title: "C++ Tutorial for Beginners",
    author: "FreeCodeCamp",
    price: "$14.99",
    videoUrl: "https://www.youtube.com/embed/vLnPwxZdW4Y",
  },
  {
    id: "java",
    title: "Java Programming Masterclass",
    author: "Tim Buchalka",
    price: "$11.99",
    videoUrl: "https://www.youtube.com/embed/eIrMbAQSU34",
  },
  {
    id: "python",
    title: "Complete Python Bootcamp",
    author: "Jose Portilla",
    price: "$13.99",
    videoUrl: "https://www.youtube.com/embed/rfscVS0vtbw",
  },
  {
    id: "js",
    title: "JavaScript Mastery",
    author: "Jonas Schmedtmann",
    price: "$14.99",
    videoUrl: "https://www.youtube.com/embed/PkZNo7MFNFg",
  },
  {
    id: "react",
    title: "React JS Full Course",
    author: "Dave Gray",
    price: "$12.99",
    videoUrl: "https://www.youtube.com/embed/bMknfKXIFA8",
  },
  {
    id: "fullstack",
    title: "Full Stack Web Development",
    author: "Angela Yu",
    price: "$14.99",
    videoUrl: "https://www.youtube.com/embed/nu_pCVPKzTk",
  },
  {
    id: "ai",
    title: "AI & Machine Learning",
    author: "Andrew Ng",
    price: "$15.99",
    videoUrl: "https://www.youtube.com/embed/ukzFI9rgwfU",
  },
];

function App() {
  const [activeAuthTab, setActiveAuthTab] = useState("login");
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authForm, setAuthForm] = useState({ name: "", email: "", password: "" });
  const [authError, setAuthError] = useState("");
  const [user, setUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [maxPrice, setMaxPrice] = useState(20);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState([]);
  const [activeVideoCourseId, setActiveVideoCourseId] = useState("");
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [messages, setMessages] = useState([
    { role: "ai", text: "Hello! I am your assistant for learning academy 2026 LMS." },
  ]);
  const [input, setInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("learning-academy-enrolled");
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        setEnrolledCourseIds(parsed);
        if (parsed[0]) setActiveVideoCourseId(parsed[0]);
      }
    } catch (_error) {
      localStorage.removeItem("learning-academy-enrolled");
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("learning-academy-enrolled", JSON.stringify(enrolledCourseIds));
  }, [enrolledCourseIds]);

  const visibleCourses = useMemo(() => {
    return courses.filter((course) => {
      const titleMatches = course.title.toLowerCase().includes(searchTerm.toLowerCase());
      const numericPrice = Number(course.price.replace("$", ""));
      return titleMatches && numericPrice <= maxPrice;
    });
  }, [maxPrice, searchTerm]);

  const courseCountLabel = useMemo(
    () => `${visibleCourses.length} Available Courses`,
    [visibleCourses.length]
  );
  const enrolledCourses = useMemo(
    () => courses.filter((course) => enrolledCourseIds.includes(course.id)),
    [enrolledCourseIds]
  );
  const activeVideoCourse =
    enrolledCourses.find((course) => course.id === activeVideoCourseId) || enrolledCourses[0] || null;

  const updateAuthField = (key, value) => {
    setAuthForm((prev) => ({ ...prev, [key]: value }));
  };

  const submitAuth = async (event) => {
    event.preventDefault();
    setAuthError("");
    if (!authForm.email || !authForm.password) return;
    try {
      const endpoint = activeAuthTab === "register" ? "/api/auth/register" : "/api/auth/login";
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(authForm),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Authentication failed.");
      }
      setUser(data.user);
      setShowAuthModal(false);
      setAuthForm({ name: "", email: "", password: "" });
    } catch (error) {
      setAuthError(error.message || "Authentication failed.");
    }
  };

  const handleSend = async () => {
    const question = input.trim();
    if (!question || chatLoading) return;
    setMessages((prev) => [...prev, { role: "user", text: question }]);
    setInput("");
    setChatLoading(true);

    const askChatApi = async (url) => {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: question }),
      });
      if (!response.ok) throw new Error("Chat API request failed");
      return response.json();
    };

    try {
      let data;
      try {
        data = await askChatApi("/api/chat");
      } catch (_proxyError) {
        // Fallback for users opening app outside Vite dev proxy.
        data = await askChatApi("http://localhost:8787/api/chat");
      }
      const reply = data?.reply || data?.message || "I can help you pick the best course path.";
      setMessages((prev) => [...prev, { role: "ai", text: reply }]);
    } catch (_error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
            text: "Great question. learning academy 2026 recommends one coding track and one AI track this month.",
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleEnroll = (courseId) => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    setEnrolledCourseIds((prev) => {
      if (prev.includes(courseId)) return prev;
      const updated = [...prev, courseId];
      if (!activeVideoCourseId) setActiveVideoCourseId(courseId);
      return updated;
    });
  };

  const handleWatchVideo = (courseId) => {
    setActiveVideoCourseId(courseId);
    setShowVideoModal(true);
  };

  const renderCourseCard = (course) => {
    const isEnrolled = enrolledCourseIds.includes(course.id);
    return (
      <article className="card" key={course.id}>
        <h4>{course.title}</h4>
        <div className="meta">
          <span>{course.author}</span>
          <strong>{course.price}</strong>
        </div>
        {!isEnrolled ? (
          <button className="btn btn-primary" onClick={() => handleEnroll(course.id)}>
            Enroll to Unlock
          </button>
        ) : (
          <button className="btn btn-success" onClick={() => handleWatchVideo(course.id)}>
            Watch Video
          </button>
        )}
      </article>
    );
  };

  return (
    <>
      <header className="topbar">
        <div className="container topbar-inner">
          <div className="brand">learning academy 2026</div>
          <nav className="nav-links">
            <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              Home
            </NavLink>
            <NavLink to="/courses" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              Courses
            </NavLink>
            <NavLink to="/profile" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              Profile
            </NavLink>
          </nav>
          {user ? (
            <button className="btn btn-outline">{user.name}</button>
          ) : (
            <button className="btn btn-outline" onClick={() => setShowAuthModal(true)}>
              Login / Register
            </button>
          )}
        </div>
      </header>

      <Routes>
        <Route
          path="/"
          element={
            <>
              <section className="hero">
                <div className="container hero-card">
                  <h1>
                    Master the <span className="highlight">Future</span>
                    <br />
                    with learning academy 2026
                  </h1>
                  <p>
                    Join thousands of students learning cutting-edge engineering, coding, and AI
                    skills from industry-leading instructors worldwide.
                  </p>
                  <a href="#course-list" className="btn btn-primary">
                    Explore All Courses
                  </a>
                </div>
              </section>

              <main className="container page-grid">
                <section>
                  <div className="section-head">
                    <h2>
                      Academy Hub: Master Your <span className="highlight">Future</span>
                    </h2>
                    <span className="tag">{courseCountLabel}</span>
                  </div>
                  <div className="cards" id="course-list">
                    {visibleCourses.map(renderCourseCard)}
                  </div>
                </section>

                <aside className="assistant">
                  <h3>Personal AI Learning Assistant</h3>
                  <p>Ask about courses, career paths, or get help with your studies instantly.</p>
                  <div className="chat-box">
                    {messages.map((msg, idx) => (
                      <div className={`msg ${msg.role}`} key={`${msg.role}-${idx}`}>
                        {msg.text}
                      </div>
                    ))}
                  </div>
                  <div className="chat-row">
                    <input
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Ask your question..."
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleSend();
                      }}
                    />
                    <button className="btn btn-primary" onClick={handleSend} disabled={chatLoading}>
                      {chatLoading ? "..." : "Send"}
                    </button>
                  </div>
                </aside>
              </main>
            </>
          }
        />
        <Route
          path="/courses"
          element={
            <main className="container courses-page">
              <div className="section-head">
                <h2>
                  Browse <span className="highlight">Courses</span>
                </h2>
                <span className="tag">{courseCountLabel}</span>
              </div>
              <div className="filters">
                <input
                  className="filter-input"
                  placeholder="Search course title..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <label className="price-label">
                  Max Price: ${maxPrice}
                  <input
                    type="range"
                    min="10"
                    max="20"
                    step="1"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                  />
                </label>
              </div>
              <div className="cards">
                {visibleCourses.map(renderCourseCard)}
              </div>
              {activeVideoCourse ? (
                <section className="video-panel">
                  <div className="section-head">
                    <h3>Now Playing: {activeVideoCourse.title}</h3>
                    <span className="tag">Enrolled</span>
                  </div>
                  <div className="video-wrap">
                    <iframe
                      src={activeVideoCourse.videoUrl}
                      title={activeVideoCourse.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                </section>
              ) : null}
            </main>
          }
        />
        <Route
          path="/profile"
          element={
            <main className="container profile-page">
              <div className="profile-card">
                <h2>Profile</h2>
                {user ? (
                  <>
                    <p>
                      <strong>Name:</strong> {user.name}
                    </p>
                    <p>
                      <strong>Email:</strong> {user.email}
                    </p>
                    <p>Keep building your learning streak with learning academy 2026.</p>
                    <p>
                      <strong>Courses Enrolled:</strong> {enrolledCourses.length}
                    </p>
                  </>
                ) : (
                  <>
                    <p>You are not logged in yet.</p>
                    <button className="btn btn-primary" onClick={() => setShowAuthModal(true)}>
                      Login / Register
                    </button>
                  </>
                )}
              </div>
              {user && enrolledCourses.length > 0 ? (
                <div className="profile-card enrolled-list">
                  <h3>My Learning Videos</h3>
                  {enrolledCourses.map((course) => (
                    <button
                      key={course.id}
                      className="btn btn-outline enrolled-btn"
                      onClick={() => handleWatchVideo(course.id)}
                    >
                      {course.title}
                    </button>
                  ))}
                  {activeVideoCourse ? (
                    <div className="video-wrap">
                      <iframe
                        src={activeVideoCourse.videoUrl}
                        title={activeVideoCourse.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  ) : null}
                </div>
              ) : null}
            </main>
          }
        />
      </Routes>

      <footer className="footer">
        <div className="container footer-grid">
          <a href="#">learning academy 2026 Business</a>
          <a href="#">Teach on learning academy 2026</a>
          <a href="#">About us</a>
          <a href="#">Help and Support</a>
        </div>
      </footer>
      {showAuthModal && (
        <div className="modal-backdrop" onClick={() => setShowAuthModal(false)}>
          <div className="modal-card" onClick={(event) => event.stopPropagation()}>
            <div className="modal-tabs">
              <button
                className={`modal-tab ${activeAuthTab === "login" ? "active" : ""}`}
                onClick={() => setActiveAuthTab("login")}
              >
                Login
              </button>
              <button
                className={`modal-tab ${activeAuthTab === "register" ? "active" : ""}`}
                onClick={() => setActiveAuthTab("register")}
              >
                Register
              </button>
            </div>
            <form className="auth-form" onSubmit={submitAuth}>
              {activeAuthTab === "register" && (
                <input
                  placeholder="Full name"
                  value={authForm.name}
                  onChange={(e) => updateAuthField("name", e.target.value)}
                />
              )}
              <input
                type="email"
                placeholder="Email"
                value={authForm.email}
                onChange={(e) => updateAuthField("email", e.target.value)}
              />
              <input
                type="password"
                placeholder="Password"
                value={authForm.password}
                onChange={(e) => updateAuthField("password", e.target.value)}
              />
              <button className="btn btn-primary" type="submit">
                {activeAuthTab === "login" ? "Login" : "Create account"}
              </button>
              {authError ? <p className="auth-error">{authError}</p> : null}
            </form>
          </div>
        </div>
      )}
      {showVideoModal && activeVideoCourse ? (
        <div className="modal-backdrop" onClick={() => setShowVideoModal(false)}>
          <div className="modal-card video-modal-card" onClick={(event) => event.stopPropagation()}>
            <div className="section-head">
              <h3>{activeVideoCourse.title}</h3>
              <button className="btn btn-outline" onClick={() => setShowVideoModal(false)}>
                Close
              </button>
            </div>
            <div className="video-wrap">
              <iframe
                src={activeVideoCourse.videoUrl}
                title={activeVideoCourse.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

export default App;
