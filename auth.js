// CO/FWD Mapping: FWD syllabus - localStorage based login/register and route guard logic.
// File Comment: Authentication and route-guard logic for login/register/dashboard access.
const AUTH_KEYS = {
  users: "medstore_users",
  loggedIn: "loggedIn",
  currentUser: "currentUser"
};

// CO4 – localStorage + Objects (read user list)
function getUsers() {
  const raw = localStorage.getItem(AUTH_KEYS.users);
  if (!raw) {
    return [];
  }

  try {
    const users = JSON.parse(raw);
    return Array.isArray(users) ? users : [];
  } catch (_) {
    return [];
  }
}

// CO4 – localStorage Persistence (write user list)
function saveUsers(users) {
  localStorage.setItem(AUTH_KEYS.users, JSON.stringify(users));
}

// CO4 – Event-driven Authentication (register flow)
function register() {
  const usernameInput = document.getElementById("newUsername");
  const passwordInput = document.getElementById("newPassword");

  const username = usernameInput?.value.trim();
  const password = passwordInput?.value.trim();

  if (!username || !password) {
    alert("Please fill all fields.");
    return;
  }

  if (password.length < 4) {
    alert("Password must be at least 4 characters.");
    return;
  }

  const users = getUsers();
  const exists = users.some((user) => user.username.toLowerCase() === username.toLowerCase());

  if (exists) {
    alert("Username already exists. Try another.");
    return;
  }

  users.push({ username, password });
  saveUsers(users);
  alert("Registration successful. Please login.");
  window.location.href = "login.html";
}

// CO4 – Event-driven Authentication (login flow)
function login() {
  const usernameInput = document.getElementById("username");
  const passwordInput = document.getElementById("password");

  const username = usernameInput?.value.trim();
  const password = passwordInput?.value.trim();

  if (!username || !password) {
    alert("Please enter username and password.");
    return;
  }

  const users = getUsers();
  const user = users.find(
    (item) => item.username.toLowerCase() === username.toLowerCase() && item.password === password
  );

  if (!user) {
    alert("Invalid username or password.");
    return;
  }

  localStorage.setItem(AUTH_KEYS.loggedIn, "true");
  localStorage.setItem(AUTH_KEYS.currentUser, user.username);
  window.location.href = "index.html";
}

// CO4 – Session control (logout flow)
function logout() {
  localStorage.removeItem(AUTH_KEYS.loggedIn);
  localStorage.removeItem(AUTH_KEYS.currentUser);
  window.location.href = "login.html";
}

// CO4 – Route guard using DOM + localStorage
(function routeGuard() {
  const page = document.body?.dataset?.page;
  const isLoggedIn = localStorage.getItem(AUTH_KEYS.loggedIn) === "true";

  if ((page === "dashboard" || page === "billing" || page === "medicines") && !isLoggedIn) {
    window.location.href = "login.html";
    return;
  }

  if ((page === "login" || page === "register") && isLoggedIn) {
    window.location.href = "index.html";
  }
})();

// CO4 – Event Handling for auth forms/buttons
(function attachAuthEvents() {
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const logoutBtn = document.getElementById("logoutBtn");

  if (loginForm) {
    loginForm.addEventListener("submit", (event) => {
      event.preventDefault();
      login();
    });
  }

  if (registerForm) {
    registerForm.addEventListener("submit", (event) => {
      event.preventDefault();
      register();
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", logout);
  }
})();

window.login = login;
window.register = register;
window.logout = logout;
window.AUTH_KEYS = AUTH_KEYS;





