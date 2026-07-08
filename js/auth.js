/**
 * auth.js — Hệ thống đăng nhập / đăng ký
 * FreelanceBoard
 *
 * Lưu user vào localStorage (fb_users, fb_current_user).
 * Tài khoản admin mặc định: admin@freelanceboard.vn / Admin@123
 */

/* ── Default admin ────────────────────────────────────────── */
var DEFAULT_ADMIN = {
  id:        "admin-001",
  lastName:  "Admin",
  firstName: "FreelanceBoard",
  email:     "admin@freelanceboard.vn",
  password:  "Admin@123",
  role:      "admin",
  avatar:    "https://ui-avatars.com/api/?name=Admin&background=2563eb&color=fff&size=128",
  createdAt: "2025-01-01T00:00:00.000Z"
};

/* ── Storage helpers ──────────────────────────────────────── */
function getUsers() {
  try {
    var raw = localStorage.getItem("fb_users");
    var users = raw ? JSON.parse(raw) : [];
    // Đảm bảo admin luôn tồn tại
    var hasAdmin = users.some(function(u) { return u.email === DEFAULT_ADMIN.email; });
    if (!hasAdmin) users.unshift(DEFAULT_ADMIN);
    return users;
  } catch(e) { return [DEFAULT_ADMIN]; }
}

function saveUsers(users) {
  localStorage.setItem("fb_users", JSON.stringify(users));
}

function getCurrentUser() {
  try {
    var raw = localStorage.getItem("fb_current_user");
    return raw ? JSON.parse(raw) : null;
  } catch(e) { return null; }
}

function setCurrentUser(user) {
  // Không lưu password vào current user
  var safe = Object.assign({}, user);
  delete safe.password;
  localStorage.setItem("fb_current_user", JSON.stringify(safe));
}

function clearCurrentUser() {
  localStorage.removeItem("fb_current_user");
}

/* ── INIT ─────────────────────────────────────────────────── */
document.addEventListener("DOMContentLoaded", function() {
  // Seed admin nếu chưa có
  var users = getUsers();
  saveUsers(users);

  updateNavbar();
  setupLoginForm();
  setupRegisterForm();

  // Logout
  var logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", function(e) {
      e.preventDefault();
      logoutUser();
    });
  }
});

/* ── UPDATE NAVBAR ────────────────────────────────────────── */
function updateNavbar() {
  var user = getCurrentUser();
  var guestEl   = document.getElementById("navGuestBtns");
  var userEl    = document.getElementById("navUserMenu");
  var nameEl    = document.getElementById("navUserName");
  var avatarEl  = document.getElementById("navAvatar");

  if (!guestEl || !userEl) return;

  if (user) {
    guestEl.classList.add("d-none");
    userEl.classList.remove("d-none");
    if (nameEl) nameEl.textContent = user.firstName || user.email;
    if (avatarEl) {
      avatarEl.src = user.avatar ||
        "https://ui-avatars.com/api/?name=" +
        encodeURIComponent((user.lastName || "") + " " + (user.firstName || "")) +
        "&background=2563eb&color=fff&size=128";
    }
  } else {
    guestEl.classList.remove("d-none");
    userEl.classList.add("d-none");
  }
}

/* ── SWITCH AUTH TAB ──────────────────────────────────────── */
function switchAuthTab(tab) {
  var loginPanel    = document.getElementById("authLoginPanel");
  var registerPanel = document.getElementById("authRegisterPanel");
  var loginBtn      = document.getElementById("tabLoginBtn");
  var registerBtn   = document.getElementById("tabRegisterBtn");

  if (!loginPanel || !registerPanel) return;

  if (tab === "login") {
    loginPanel.classList.remove("d-none");
    registerPanel.classList.add("d-none");
    if (loginBtn)    loginBtn.classList.add("active");
    if (registerBtn) registerBtn.classList.remove("active");
  } else {
    loginPanel.classList.add("d-none");
    registerPanel.classList.remove("d-none");
    if (loginBtn)    loginBtn.classList.remove("active");
    if (registerBtn) registerBtn.classList.add("active");
  }
}

/* ── TOGGLE PASSWORD ──────────────────────────────────────── */
function togglePassword(inputId, btn) {
  var input = document.getElementById(inputId);
  if (!input) return;
  var icon = btn.querySelector("i");
  if (input.type === "password") {
    input.type = "text";
    if (icon) { icon.classList.remove("bi-eye"); icon.classList.add("bi-eye-slash"); }
  } else {
    input.type = "password";
    if (icon) { icon.classList.remove("bi-eye-slash"); icon.classList.add("bi-eye"); }
  }
}

/* ── LOGIN ────────────────────────────────────────────────── */
function setupLoginForm() {
  var form = document.getElementById("loginForm");
  if (!form) return;

  form.addEventListener("submit", function(e) {
    e.preventDefault();

    var email    = document.getElementById("loginEmail").value.trim();
    var password = document.getElementById("loginPassword").value;

    // Clear errors
    clearAuthError("loginEmail",    "loginEmailError");
    clearAuthError("loginPassword", "loginPasswordError");

    var valid = true;
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showAuthError("loginEmail", "loginEmailError", "Email không hợp lệ");
      valid = false;
    }
    if (!password || password.length < 6) {
      showAuthError("loginPassword", "loginPasswordError", "Mật khẩu ít nhất 6 ký tự");
      valid = false;
    }
    if (!valid) return;

    // Loading
    var btn = form.querySelector(".btn-submit-full");
    setLoading(btn, true);

    // Giả lập delay API
    setTimeout(function() {
      var users = getUsers();
      var user  = null;
      for (var i = 0; i < users.length; i++) {
        if (users[i].email === email && users[i].password === password) {
          user = users[i]; break;
        }
      }

      setLoading(btn, false);

      if (!user) {
        showAuthError("loginPassword", "loginPasswordError", "Email hoặc mật khẩu không đúng");
        return;
      }

      setCurrentUser(user);
      updateNavbar();

      // Đóng modal
      var modal = bootstrap.Modal.getInstance(document.getElementById("authModal"));
      if (modal) modal.hide();

      showToast("mainToast", "mainToastBody",
        "Chào mừng, " + (user.firstName || user.email) + "!",
        "success"
      );

      form.reset();
    }, 600);
  });
}

/* ── REGISTER ─────────────────────────────────────────────── */
function setupRegisterForm() {
  var form = document.getElementById("registerForm");
  if (!form) return;

  form.addEventListener("submit", function(e) {
    e.preventDefault();

    var lastName  = document.getElementById("regLastName").value.trim();
    var firstName = document.getElementById("regFirstName").value.trim();
    var email     = document.getElementById("regEmail").value.trim();
    var password  = document.getElementById("regPassword").value;
    var roleEl    = form.querySelector("input[name='regRole']:checked");
    var role      = roleEl ? roleEl.value : "client";
    var terms     = document.getElementById("regTerms").checked;

    // Clear errors
    ["regLastName","regFirstName","regEmail","regPassword","regTerms"].forEach(function(id) {
      clearAuthError(id, id + "Error");
    });

    var valid = true;
    if (!lastName) { showAuthError("regLastName", "regLastNameError", "Vui lòng nhập họ"); valid = false; }
    if (!firstName) { showAuthError("regFirstName", "regFirstNameError", "Vui lòng nhập tên"); valid = false; }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showAuthError("regEmail", "regEmailError", "Email không hợp lệ"); valid = false;
    }
    if (!password || password.length < 6) {
      showAuthError("regPassword", "regPasswordError", "Mật khẩu ít nhất 6 ký tự"); valid = false;
    }
    if (!terms) {
      showAuthError("regTerms", "regTermsError", "Bạn phải đồng ý với điều khoản sử dụng"); valid = false;
    }
    if (!valid) return;

    var btn = form.querySelector(".btn-submit-full");
    setLoading(btn, true);

    setTimeout(function() {
      var users = getUsers();
      // Kiểm tra email đã tồn tại chưa
      var exists = users.some(function(u) { return u.email === email; });
      if (exists) {
        showAuthError("regEmail", "regEmailError", "Email này đã được đăng ký");
        setLoading(btn, false);
        return;
      }

      var newUser = {
        id:        "user-" + Date.now(),
        lastName:  lastName,
        firstName: firstName,
        email:     email,
        password:  password,
        role:      role,
        avatar:    "https://ui-avatars.com/api/?name=" +
                   encodeURIComponent(lastName + " " + firstName) +
                   "&background=2563eb&color=fff&size=128",
        createdAt: new Date().toISOString()
      };

      users.push(newUser);
      saveUsers(users);
      setCurrentUser(newUser);
      updateNavbar();

      setLoading(btn, false);

      var modal = bootstrap.Modal.getInstance(document.getElementById("authModal"));
      if (modal) modal.hide();

      showToast("mainToast", "mainToastBody",
        "Đăng ký thành công! Chào mừng, " + firstName + "!",
        "success"
      );
      form.reset();
    }, 700);
  });
}

/* ── LOGOUT ───────────────────────────────────────────────── */
function logoutUser() {
  clearCurrentUser();
  updateNavbar();
  showToast("mainToast", "mainToastBody", "Đã đăng xuất thành công.", "info");
}

/* ── CHECK AUTH (dùng cho admin.html) ────────────────────── */
function requireAuth() {
  var user = getCurrentUser();
  if (!user) {
    window.location.href = "index.html";
    return null;
  }
  return user;
}

/* ── HELPERS ──────────────────────────────────────────────── */
function showAuthError(fieldId, errorId, msg) {
  var field = document.getElementById(fieldId);
  var err   = document.getElementById(errorId);
  if (field && field.classList) field.classList.add("is-invalid");
  if (field && field.style !== undefined) { /* form-input-custom */ }
  if (err) err.textContent = msg;
}

function clearAuthError(fieldId, errorId) {
  var field = document.getElementById(fieldId);
  var err   = document.getElementById(errorId);
  if (field && field.classList) field.classList.remove("is-invalid");
  if (err) err.textContent = "";
}

function setLoading(btn, loading) {
  if (!btn) return;
  var textEl    = btn.querySelector(".btn-text");
  var loadingEl = btn.querySelector(".btn-loading");
  btn.disabled  = loading;
  if (textEl)    textEl.classList.toggle("d-none", loading);
  if (loadingEl) loadingEl.classList.toggle("d-none", !loading);
}