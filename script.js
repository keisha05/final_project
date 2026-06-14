// ---------- STORAGE KEYS ----------
  const USERS_KEY = "heritage_users";
  const VISITORS_KEY = "heritage_visitors";
  const FEEDBACKS_KEY = "heritage_feedbacks";
  const SESSION_KEY = "heritage_session";

  // ---------- HELPER FUNCTIONS ----------
  function getUsers() {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
  }
  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }
  function getVisitors() {
    return JSON.parse(localStorage.getItem(VISITORS_KEY)) || [];
  }
  function saveVisitors(visitors) {
    localStorage.setItem(VISITORS_KEY, JSON.stringify(visitors));
  }
  function getFeedbacks() {
    return JSON.parse(localStorage.getItem(FEEDBACKS_KEY)) || [];
  }
  function saveFeedbacks(feedbacks) {
    localStorage.setItem(FEEDBACKS_KEY, JSON.stringify(feedbacks));
  }
  function getSession() {
    return JSON.parse(localStorage.getItem(SESSION_KEY));
  }
  function setSession(user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  }
  function clearSession() {
    localStorage.removeItem(SESSION_KEY);
  }

  // ---- init default admin if none ----
  function initDefaultAdmin() {
    let users = getUsers();
    const adminExists = users.some(u => u.role === "admin");
    if (!adminExists) {
      users.push({
        id: Date.now() + 1,
        email: "admin@heritage.com",
        password: "admin123",
        fullname: "Admin User",
        role: "admin"
      });
      saveUsers(users);
    }
  }
  initDefaultAdmin();

  // escape helper
  function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function(m) {
      if (m === '&') return '&amp;';
      if (m === '<') return '&lt;';
      if (m === '>') return '&gt;';
      return m;
    });
  }

  // ---- RENDER ENGINE ----
  const appRoot = document.getElementById("appRoot");
  const navRight = document.getElementById("navRightSection");

  function renderNav() {
    const sessionUser = getSession();
    if (!sessionUser) {
      navRight.innerHTML = `
        <button class="btn btn-sm btn-outline-light me-2" onclick="navigateTo('login')">Login</button>
        <button class="btn btn-sm btn-light" onclick="navigateTo('signup')">Sign Up</button>
      `;
    } else {
      navRight.innerHTML = `
        <span class="text-light me-2"><i class="fas fa-user-circle"></i> ${escapeHtml(sessionUser.fullname)} <span class="role-badge ms-1">${sessionUser.role === 'admin' ? 'Admin' : 'Visitor'}</span></span>
        <button class="btn btn-sm logout-btn" onclick="logout()"><i class="fas fa-sign-out-alt"></i> Logout</button>
      `;
    }
  }

  function navigateTo(page, optionalData = null) {
    const user = getSession();
    if (!user && page !== 'login' && page !== 'signup') {
      page = 'login';
    }
    if (user && user.role !== 'admin' && page === 'dashboard') {
      page = 'visitor_portal';
    }
    if (user && user.role === 'admin' && page === 'visitor_portal') {
      page = 'dashboard';
    }
    renderPage(page, optionalData);
  }

  function renderPage(page) {
    if (page === 'login') renderLogin();
    else if (page === 'signup') renderSignup();
    else if (page === 'visitor_portal') renderVisitorPortal();
    else if (page === 'dashboard') renderAdminDashboard();
    else renderLogin();
    renderNav();
  }

  // ---------- LOGIN PAGE (with card styling) ----------
  function renderLogin() {
    appRoot.innerHTML = `
      <div class="container" style="max-width: 550px; margin-top: 3rem;">
        <div class="form-card auth-card">
          <h2 class="text-center mb-3"><i class="fas fa-sign-in-alt me-2 text-primary"></i>Welcome Back</h2>
          <p class="text-center text-muted mb-4">Sign in to access visitor or admin panel</p>
          <form id="loginForm">
            <div class="mb-3">
              <label>Email address</label>
              <input type="email" class="form-control" id="loginEmail" placeholder="your@email.com" required>
            </div>
            <div class="mb-3">
              <label>Password</label>
              <input type="password" class="form-control" id="loginPassword" placeholder="••••••" required>
            </div>
            <button type="submit" class="btn btn-primary w-100">Login</button>
            <div id="loginError" class="alert alert-danger mt-3 d-none"></div>
          </form>
          <hr class="my-4">
          <p class="text-center mb-0">Don't have an account? <a href="#" onclick="navigateTo('signup')" class="text-decoration-none fw-semibold">Sign up</a></p>
        </div>
      </div>
    `;
    document.getElementById("loginForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = document.getElementById("loginEmail").value.trim();
      const password = document.getElementById("loginPassword").value;
      const users = getUsers();
      const matched = users.find(u => u.email === email && u.password === password);
      if (matched) {
        setSession({ id: matched.id, email: matched.email, fullname: matched.fullname, role: matched.role });
        if (matched.role === 'admin') navigateTo('dashboard');
        else navigateTo('visitor_portal');
      } else {
        const errDiv = document.getElementById("loginError");
        errDiv.innerText = "Invalid email or password. Try again.";
        errDiv.classList.remove("d-none");
      }
    });
  }

  // ---------- SIGNUP PAGE ----------
  function renderSignup() {
    appRoot.innerHTML = `
      <div class="container" style="max-width: 600px; margin-top: 2rem;">
        <div class="form-card auth-card">
          <h2 class="text-center mb-3"><i class="fas fa-user-plus me-2 text-success"></i>Create Account</h2>
          <form id="signupForm">
            <div class="mb-3">
              <label>Full Name</label>
              <input type="text" class="form-control" id="signupName" placeholder="John Heritage" required>
            </div>
            <div class="mb-3">
              <label>Email Address</label>
              <input type="email" class="form-control" id="signupEmail" placeholder="visitor@example.com" required>
            </div>
            <div class="mb-3">
              <label>Password</label>
              <input type="password" class="form-control" id="signupPassword" placeholder="minimum 6 chars" required>
            </div>
            <div class="mb-3">
              <label>Confirm Password</label>
              <input type="password" class="form-control" id="signupConfirm" placeholder="confirm password" required>
            </div>
            <button type="submit" class="btn btn-primary w-100">Register as Visitor</button>
            <div id="signupError" class="alert alert-danger mt-3 d-none"></div>
          </form>
          <p class="text-center mt-3">Already have an account? <a href="#" onclick="navigateTo('login')" class="text-decoration-none">Login</a></p>
        </div>
      </div>
    `;
    document.getElementById("signupForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const fullname = document.getElementById("signupName").value.trim();
      const email = document.getElementById("signupEmail").value.trim();
      const password = document.getElementById("signupPassword").value;
      const confirm = document.getElementById("signupConfirm").value;
      const errorDiv = document.getElementById("signupError");
      if (password !== confirm) {
        errorDiv.innerText = "Passwords do not match.";
        errorDiv.classList.remove("d-none");
        return;
      }
      if (password.length < 4) {
        errorDiv.innerText = "Password must be at least 4 characters.";
        errorDiv.classList.remove("d-none");
        return;
      }
      const users = getUsers();
      if (users.find(u => u.email === email)) {
        errorDiv.innerText = "Email already registered.";
        errorDiv.classList.remove("d-none");
        return;
      }
      const newUser = {
        id: Date.now(),
        fullname: fullname,
        email: email,
        password: password,
        role: "visitor"
      };
      users.push(newUser);
      saveUsers(users);
      setSession({ id: newUser.id, email: newUser.email, fullname: newUser.fullname, role: "visitor" });
      navigateTo('visitor_portal');
    });
  }

  // ---------- VISITOR PORTAL (Registration + Feedback) with hero? we keep simple but using cards ----------
  function renderVisitorPortal() {
    const currentUser = getSession();
    const userVisits = getVisitors().filter(v => v.email === currentUser?.email);
    appRoot.innerHTML = `
      <div class="container mt-4">
        <div class="row g-4">
          <div class="col-lg-6">
            <div class="form-card">
              <h4 class="mb-3"><i class="fas fa-clipboard-list text-primary"></i> Visitor Registration</h4>
              <form id="visitorRegForm">
                <div class="mb-3">
                  <input type="text" class="form-control" name="fullname" placeholder="Full Name *" required>
                </div>
                <div class="mb-3">
                  <input type="tel" class="form-control" name="contact" placeholder="Contact Number *" required>
                </div>
                <div class="mb-3">
                  <input type="email" class="form-control" name="email" placeholder="Email Address *" value="${escapeHtml(currentUser?.email || '')}" required>
                </div>
                <div class="mb-3">
                  <input type="date" class="form-control" name="visitDate" required>
                </div>
                <div class="mb-3">
                  <input type="text" class="form-control" name="address" placeholder="Address *" required>
                </div>
                <div class="mb-3">
                  <select class="form-select" name="purpose" required>
                    <option value="">Select Purpose</option>
                    <option>Educational Tour</option><option>Research</option><option>Sightseeing</option>
                    <option>Cultural Event</option><option>Historical Study</option>
                  </select>
                </div>
                <button type="submit" class="btn btn-primary w-100">Register Visit</button>
                <div id="visitorRegSuccess" class="alert alert-success mt-3 d-none">✓ Visit registered successfully!</div>
              </form>
            </div>
          </div>
          <div class="col-lg-6">
            <div class="form-card">
              <h4 class="mb-3"><i class="fas fa-star text-warning"></i> Share Feedback</h4>
              <form id="feedbackFormPortal">
                <div class="text-center mb-3" id="starRatingWidget">
                  <span class="star" data-val="1">★</span><span class="star" data-val="2">★</span>
                  <span class="star" data-val="3">★</span><span class="star" data-val="4">★</span>
                  <span class="star" data-val="5">★</span>
                </div>
                <input type="hidden" id="ratingValue" required>
                <textarea class="form-control mb-3" id="feedbackComment" rows="3" placeholder="Write your experience..."></textarea>
                <button type="submit" class="btn btn-success w-100">Submit Feedback</button>
                <div id="feedbackSuccessMsg" class="alert alert-success mt-3 d-none">Thank you for your feedback!</div>
              </form>
            </div>
            <div class="table-card mt-4">
              <h5><i class="fas fa-history"></i> Your Recent Visits</h5>
              <div id="userVisitHistory" style="max-height: 250px; overflow-y: auto;">
                ${userVisits.length === 0 ? '<p class="text-muted">No past visits yet.</p>' : 
                  `<ul class="list-group list-group-flush">${userVisits.slice(-5).map(v => `<li class="list-group-item">📅 ${new Date(v.visitDate).toLocaleDateString()} — ${escapeHtml(v.purpose)} — ${escapeHtml(v.fullname)}</li>`).join('')}</ul>`
                }
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Star rating logic
    let selectedRating = 0;
    const stars = document.querySelectorAll("#starRatingWidget .star");
    const ratingHidden = document.getElementById("ratingValue");
    function updateStarsUI(val) {
      stars.forEach(star => {
        const sVal = parseInt(star.getAttribute("data-val"));
        if (sVal <= val) star.classList.add("active");
        else star.classList.remove("active");
      });
    }
    stars.forEach(star => {
      star.addEventListener("click", () => {
        selectedRating = parseInt(star.getAttribute("data-val"));
        ratingHidden.value = selectedRating;
        updateStarsUI(selectedRating);
      });
    });
    // visitor registration
    document.getElementById("visitorRegForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const sessionUser = getSession();
      if (!sessionUser) { alert("Session expired, login again"); navigateTo('login'); return; }
      const visitorEntry = {
        id: Date.now(),
        fullname: fd.get("fullname"),
        contact: fd.get("contact"),
        email: fd.get("email"),
        address: fd.get("address"),
        visitDate: fd.get("visitDate"),
        purpose: fd.get("purpose"),
        timestamp: new Date().toISOString(),
        userId: sessionUser.id
      };
      let all = getVisitors();
      all.push(visitorEntry);
      saveVisitors(all);
      const successDiv = document.getElementById("visitorRegSuccess");
      successDiv.classList.remove("d-none");
      setTimeout(() => successDiv.classList.add("d-none"), 2000);
      e.target.reset();
      // refresh history
      const updated = getVisitors().filter(v => v.email === sessionUser.email);
      const historyDiv = document.getElementById("userVisitHistory");
      if (historyDiv) {
        if (updated.length === 0) historyDiv.innerHTML = '<p class="text-muted">No past visits yet.</p>';
        else historyDiv.innerHTML = `<ul class="list-group list-group-flush">${updated.slice(-5).map(v => `<li class="list-group-item">📅 ${new Date(v.visitDate).toLocaleDateString()} — ${escapeHtml(v.purpose)} — ${escapeHtml(v.fullname)}</li>`).join('')}</ul>`;
      }
    });
    // feedback submit
    document.getElementById("feedbackFormPortal").addEventListener("submit", async (e) => {
      e.preventDefault();
      const ratingVal = ratingHidden.value;
      const comment = document.getElementById("feedbackComment").value;
      if (!ratingVal || ratingVal < 1) { alert("Please select a star rating!"); return; }
      const sessionUser = getSession();
      const newFeedback = {
        id: Date.now(),
        rating: parseInt(ratingVal),
        comment: comment,
        date: new Date().toISOString(),
        userEmail: sessionUser.email,
        userName: sessionUser.fullname
      };
      let allFeed = getFeedbacks();
      allFeed.push(newFeedback);
      saveFeedbacks(allFeed);
      const successMsg = document.getElementById("feedbackSuccessMsg");
      successMsg.classList.remove("d-none");
      setTimeout(() => successMsg.classList.add("d-none"), 2500);
      document.getElementById("feedbackComment").value = "";
      ratingHidden.value = "";
      updateStarsUI(0);
      selectedRating = 0;
    });
  }

  // ---------- ADMIN DASHBOARD (stats + chart + table) with original CSS classes ----------
  function renderAdminDashboard() {
    let visitors = getVisitors();
    let feedbacks = getFeedbacks();
    const totalRating = feedbacks.reduce((sum, f) => sum + (f.rating || 0), 0);
    const avgRating = feedbacks.length ? (totalRating / feedbacks.length).toFixed(1) : 0;

    // group by date for chart
    const dateMap = new Map();
    visitors.forEach(v => { let d = v.visitDate; dateMap.set(d, (dateMap.get(d) || 0) + 1); });
    const labels = Array.from(dateMap.keys()).sort();
    const counts = labels.map(l => dateMap.get(l));

    appRoot.innerHTML = `
      <div class="container mt-4">
        <div class="dashboard-header mb-4">
          <h3><i class="fas fa-chart-line"></i> Heritage Site Analytics Dashboard</h3>
          <small>Admin real-time monitoring</small>
        </div>
        <div class="row g-4">
          <div class="col-md-4"><div class="stats-card"><h5>Total Visitors</h5><h2 id="statTotalVisitors">${visitors.length}</h2></div></div>
          <div class="col-md-4"><div class="stats-card"><h5>Total Feedback</h5><h2 id="statTotalFeedback">${feedbacks.length}</h2></div></div>
          <div class="col-md-4"><div class="stats-card"><h5>Average Rating</h5><h2 id="statAvgRating">${avgRating}</h2></div></div>
        </div>
        <div class="table-card mt-4">
          <h5 class="mb-3"><i class="fas fa-chart-bar"></i> Visitor Analytics (Per Day)</h5>
          <canvas id="adminChart" style="max-height: 300px;"></canvas>
        </div>
        <div class="table-card mt-4">
          <div class="d-flex flex-wrap gap-2 mb-3 align-items-center">
            <input type="text" id="adminSearch" class="form-control" placeholder="🔍 Search visitor name..." style="max-width:280px;">
            <button class="btn btn-success" onclick="exportAdminCSV()"><i class="fas fa-download"></i> Export CSV</button>
            <button class="btn btn-danger" onclick="clearAllData()"><i class="fas fa-trash-alt"></i> Clear Data</button>
          </div>
          <h5><i class="fas fa-table"></i> Visitor Records</h5>
          <div style="overflow-x: auto;">
            <table class="table table-hover align-middle">
              <thead class="table-light"><tr><th>Name</th><th>Email</th><th>Purpose</th><th>Date</th></tr></thead>
              <tbody id="adminVisitorTableBody"></tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    function renderAdminTable(filteredData) {
      const tbody = document.getElementById("adminVisitorTableBody");
      if (!tbody) return;
      const data = filteredData || visitors;
      tbody.innerHTML = "";
      if (data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="text-center">No visitor records found.</td></tr>';
        return;
      }
      data.forEach(v => {
        tbody.innerHTML += `<tr><td>${escapeHtml(v.fullname)}</td><td>${escapeHtml(v.email)}</td><td>${escapeHtml(v.purpose)}</td><td>${new Date(v.visitDate).toLocaleDateString()}</td></tr>`;
      });
    }
    renderAdminTable(visitors);

    document.getElementById("adminSearch")?.addEventListener("input", (e) => {
      const kw = e.target.value.toLowerCase();
      const filtered = visitors.filter(v => v.fullname.toLowerCase().includes(kw));
      renderAdminTable(filtered);
    });

    // Chart.js render
    const ctx = document.getElementById("adminChart")?.getContext("2d");
    let chartInstance = null;
    if (ctx) {
      if (window._adminChartInstance) window._adminChartInstance.destroy();
      chartInstance = new Chart(ctx, {
        type: "bar",
        data: { labels: labels.length ? labels : ["No Data"], datasets: [{ label: "Visitors per Day", data: labels.length ? counts : [0], backgroundColor: "#0d6efd", borderRadius: 8 }] },
        options: { responsive: true, maintainAspectRatio: true }
      });
      window._adminChartInstance = chartInstance;
    }
    window.updateAdminStats = () => {
      const freshVisitors = getVisitors();
      const freshFeedbacks = getFeedbacks();
      const totalR = freshFeedbacks.reduce((s,f)=> s + (f.rating||0),0);
      const avg = freshFeedbacks.length ? (totalR/freshFeedbacks.length).toFixed(1) : 0;
      document.getElementById("statTotalVisitors").innerText = freshVisitors.length;
      document.getElementById("statTotalFeedback").innerText = freshFeedbacks.length;
      document.getElementById("statAvgRating").innerText = avg;
      visitors = freshVisitors;
      feedbacks = freshFeedbacks;
      renderAdminTable(visitors);
      // update chart
      const newDateMap = new Map();
      freshVisitors.forEach(v => { let d = v.visitDate; newDateMap.set(d, (newDateMap.get(d) || 0) + 1); });
      const newLabels = Array.from(newDateMap.keys()).sort();
      const newCounts = newLabels.map(l => newDateMap.get(l));
      if (window._adminChartInstance) {
        window._adminChartInstance.data.labels = newLabels.length ? newLabels : ["No Data"];
        window._adminChartInstance.data.datasets[0].data = newLabels.length ? newCounts : [0];
        window._adminChartInstance.update();
      }
    };
  }

  // Global admin actions
  window.exportAdminCSV = () => {
    const visitors = getVisitors();
    let csvRows = [["Name","Email","Purpose","Visit Date","Contact","Address"]];
    visitors.forEach(v => {
      csvRows.push([v.fullname, v.email, v.purpose, v.visitDate, v.contact || "", v.address || ""]);
    });
    const csvContent = csvRows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csvContent], {type: "text/csv"});
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "heritage_visitors_data.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  };
  window.clearAllData = () => {
    if(confirm("⚠️ WARNING: This will delete ALL visitor records and ALL feedback. Admin account remains. Continue?")){
      localStorage.removeItem(VISITORS_KEY);
      localStorage.removeItem(FEEDBACKS_KEY);
      if(window.updateAdminStats) window.updateAdminStats();
      alert("All visitor & feedback data cleared.");
    }
  };
  function logout() {
    clearSession();
    navigateTo('login');
  }

  // initial routing
  const session = getSession();
  if (session) {
    if (session.role === 'admin') renderPage('dashboard');
    else renderPage('visitor_portal');
  } else {
    renderPage('login');
  }
  renderNav();
  window.navigateTo = navigateTo;
  window.logout = logout;