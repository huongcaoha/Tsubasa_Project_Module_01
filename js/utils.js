(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.TsubasaUtils = api;
  }
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  const STORAGE_KEYS = {
    USERS: "users",
    CURRENT_USER: "currentUser",
    REMEMBERED_EMAIL: "rememberedEmail",
    FLASH_TOAST: "flashNotification",
  };

  /**
   * Default seeded users matching Sheet 3 credentials and Figma Dashboard mockup.
   */
  const DEFAULT_USERS = [
    {
      id: 1,
      userCode: "TR001",
      username: "Leanne Graham",
      email: "Sincere@april.biz",
      password: "sincere@123",
      role: "ADMIN",
      status: true,
      birthday: "31/01/1995",
      description: "System administrator account",
    },
    {
      id: 2,
      userCode: "TR002",
      username: "Ervin Howell",
      email: "Shanna@melissa.tv",
      password: "shanna@123",
      role: "USER",
      status: false,
      birthday: "02/01/1994",
      description: "Standard user account",
    },
    {
      id: 3,
      userCode: "TR003",
      username: "Clementine Bauch",
      email: "Julianne@kory.org",
      password: "clementine@123",
      role: "USER",
      status: true,
      birthday: "29/10/1995",
      description: "Product contributor",
    },
    {
      id: 4,
      userCode: "TR004",
      username: "Patricia Lebsack",
      email: "Lucio@annie.ca",
      password: "patricia@123",
      role: "USER",
      status: false,
      birthday: "15/07/1995",
      description: "Support team member",
    },
    {
      id: 5,
      userCode: "TR005",
      username: "Kurtis Weissnat",
      email: "Telly.Hger@billy.biz",
      password: "kurtis@123",
      role: "ADMIN",
      status: false,
      birthday: "14/09/1999",
      description: "Operations coordinator",
    },
    {
      id: 6,
      userCode: "TR006",
      username: "Chelsey Dietrich",
      email: "Lucio_Hettinger@annie.ca",
      password: "chelsey@123",
      role: "USER",
      status: true,
      birthday: "11/03/1997",
      description: "Design reviewer",
    },
    {
      id: 7,
      userCode: "TR007",
      username: "Dennis Schulist",
      email: "Karley_Dach@jasper.info",
      password: "dennis@123",
      role: "USER",
      status: true,
      birthday: "22/06/1996",
      description: "Frontend developer",
    },
    {
      id: 8,
      userCode: "TR008",
      username: "Nicholas Runolfsdottir",
      email: "Sherwood@rosamond.me",
      password: "nicholas@123",
      role: "USER",
      status: false,
      birthday: "08/12/1993",
      description: "QA engineer",
    },
    {
      id: 9,
      userCode: "TR009",
      username: "Glenna Reichert",
      email: "Chaim_McDermott@dana.io",
      password: "glenna@123",
      role: "ADMIN",
      status: true,
      birthday: "19/04/1998",
      description: "Team lead",
    },
    {
      id: 10,
      userCode: "TR010",
      username: "Clementina DuBuque",
      email: "Rey.Padberg@karina.biz",
      password: "clementina@123",
      role: "USER",
      status: true,
      birthday: "05/08/1995",
      description: "Content specialist",
    },
    {
      id: 11,
      userCode: "TR011",
      username: "Minh Nguyen",
      email: "minh.nguyen@rikkei.edu.vn",
      password: "minh@1234",
      role: "USER",
      status: true,
      birthday: "12/05/1997",
      description: "Tsubasa trainee",
    },
    {
      id: 12,
      userCode: "TR012",
      username: "Hoa Tran",
      email: "hoa.tran@rikkei.edu.vn",
      password: "hoa@12345",
      role: "USER",
      status: false,
      birthday: "20/11/1998",
      description: "Tsubasa trainee",
    },
  ];

  function resolveLocalStorage(storage) {
    if (storage) return storage;
    return typeof localStorage !== "undefined" ? localStorage : null;
  }

  function formatUserCodeNumber(num) {
    return "TR" + String(num).padStart(3, "0");
  }

  /**
   * Normalize legacy Sheet 3 user objects so every record carries expected UI fields.
   */
  function normalizeUser(user, fallbackIndex = 0) {
    const idNum = Number(user && user.id) > 0 ? Number(user.id) : fallbackIndex + 1;
    const rawCode = user && typeof user.userCode === "string" ? user.userCode.trim() : "";
    const statusBool =
      typeof user?.status === "boolean"
        ? user.status
        : String(user?.status).toLowerCase() !== "false" &&
          String(user?.status).toLowerCase() !== "deactivate";

    return {
      id: idNum,
      userCode: rawCode || formatUserCodeNumber(idNum),
      username: String(user?.username ?? ""),
      email: String(user?.email ?? ""),
      password: String(user?.password ?? ""),
      role: user?.role === "ADMIN" ? "ADMIN" : "USER",
      status: statusBool,
      birthday: String(user?.birthday ?? "01/01/2000"),
      description: String(user?.description ?? ""),
    };
  }

  /**
   * Generate a unique TR-prefixed userCode that cannot collide even when rows were deleted.
   */
  function generateUniqueUserCode(users) {
    const list = Array.isArray(users) ? users : [];
    const usedCodes = new Set(
      list.map((u) => String(u?.userCode ?? "").trim().toUpperCase()).filter(Boolean)
    );
    let maxNum = 0;
    for (const u of list) {
      const match = /^TR(\d+)$/i.exec(String(u?.userCode ?? "").trim());
      if (match) {
        maxNum = Math.max(maxNum, Number(match[1]));
      }
      if (Number(u?.id) > maxNum) {
        maxNum = Number(u.id);
      }
    }
    let candidateNum = maxNum + 1;
    while (usedCodes.has(formatUserCodeNumber(candidateNum))) {
      candidateNum += 1;
    }
    return formatUserCodeNumber(candidateNum);
  }

  function generateNextUserId(users) {
    const list = Array.isArray(users) ? users : [];
    let maxId = 0;
    for (const u of list) {
      const num = Number(u?.id);
      if (Number.isFinite(num) && num > maxId) {
        maxId = num;
      }
    }
    return maxId + 1;
  }

  function initializeUsers(storage) {
    const store = resolveLocalStorage(storage);
    if (!store) return DEFAULT_USERS.map((u, idx) => normalizeUser(u, idx));

    const raw = store.getItem(STORAGE_KEYS.USERS);
    if (raw === null) {
      const seeded = DEFAULT_USERS.map((u, idx) => normalizeUser(u, idx));
      store.setItem(STORAGE_KEYS.USERS, JSON.stringify(seeded));
      return seeded;
    }

    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const normalized = parsed.map((u, idx) => normalizeUser(u, idx));
        const seenCodes = new Set();
        for (const item of normalized) {
          const upper = item.userCode.toUpperCase();
          if (seenCodes.has(upper)) {
            item.userCode = generateUniqueUserCode(normalized);
          }
          seenCodes.add(item.userCode.toUpperCase());
        }
        return normalized;
      }
    } catch (_) {
      // Corrupt JSON falls back to initial seed data so app recovers cleanly.
    }
    const seeded = DEFAULT_USERS.map((u, idx) => normalizeUser(u, idx));
    store.setItem(STORAGE_KEYS.USERS, JSON.stringify(seeded));
    return seeded;
  }

  function getUsers(storage) {
    return initializeUsers(storage);
  }

  function saveUsers(users, storage) {
    const store = resolveLocalStorage(storage);
    if (!store) return;
    const normalized = (Array.isArray(users) ? users : []).map((u, idx) => normalizeUser(u, idx));
    store.setItem(STORAGE_KEYS.USERS, JSON.stringify(normalized));
  }

  function formatIsoDateToDisplay(isoStr) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoStr ?? "").trim());
    if (!match) return "";
    return `${match[3]}/${match[2]}/${match[1]}`;
  }

  function formatDisplayDateToIso(displayStr) {
    const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(displayStr ?? "").trim());
    if (!match) return "";
    return `${match[3]}-${match[2]}-${match[1]}`;
  }

  function isValidDisplayDate(displayStr) {
    const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(displayStr ?? "").trim());
    if (!match) return false;
    const day = Number(match[1]);
    const month = Number(match[2]);
    const year = Number(match[3]);
    if (month < 1 || month > 12 || day < 1 || year < 1900 || year > 2100) return false;
    const d = new Date(year, month - 1, day);
    return d.getFullYear() === year && d.getMonth() === month - 1 && d.getDate() === day;
  }

  function resolveSessionStorage(storage) {
    if (storage) return storage;
    return typeof sessionStorage !== "undefined" ? sessionStorage : null;
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function isValidEmail(email) {
    const clean = String(email ?? "").trim();
    if (!clean || clean.includes("..")) return false;
    return /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/.test(
      clean
    ) && /\.[a-zA-Z]{2,}$/.test(clean);
  }

  function normalizeEmail(email) {
    return String(email ?? "").trim().toLowerCase();
  }

  function validateRegisterForm({ email, username, password }, existingUsers = []) {
    const errors = [];
    const cleanEmail = String(email ?? "").trim();
    const cleanUsername = String(username ?? "").trim();
    const rawPassword = String(password ?? "");

    if (!cleanEmail) {
      errors.push("Email không được bỏ trống");
    } else if (!isValidEmail(cleanEmail)) {
      errors.push("Email phải đúng định dạng");
    } else if (
      existingUsers.some((u) => normalizeEmail(u?.email) === normalizeEmail(cleanEmail))
    ) {
      errors.push("Email đã tồn tại trong hệ thống");
    }

    if (!cleanUsername) {
      errors.push("Username không được bỏ trống");
    }

    if (!rawPassword.trim()) {
      errors.push("Mật khẩu không được bỏ trống");
    } else {
      if (rawPassword.length < 8) {
        errors.push("Mật khẩu phải có tối thiểu 8 ký tự");
      }
      if (!/\d/.test(rawPassword)) {
        errors.push("Mật khẩu phải bao gồm cả chữ số");
      }
      if (!/[a-z]/.test(rawPassword) || !/[A-Z]/.test(rawPassword)) {
        errors.push("Mật khẩu phải có cả chữ thường và chữ hoa");
      }
    }

    return { valid: errors.length === 0, errors };
  }

  function validateLoginForm({ email, password }, existingUsers = []) {
    const errors = [];
    const cleanEmail = String(email ?? "").trim();
    const rawPassword = String(password ?? "");

    if (!rawPassword.trim()) {
      errors.push("Mật khẩu không được bỏ trống");
    }
    if (!cleanEmail) {
      errors.push("Email không được bỏ trống");
    }

    if (errors.length > 0) {
      return { valid: false, errors, user: null };
    }

    const matched = existingUsers.find(
      (u) => normalizeEmail(u?.email) === normalizeEmail(cleanEmail) && u?.password === rawPassword
    );
    if (!matched) {
      return {
        valid: false,
        errors: ["Email hoặc mật khẩu không tồn tại"],
        user: null,
      };
    }

    return { valid: true, errors: [], user: normalizeUser(matched) };
  }

  function validateUserForm(
    { userCode, username, email, password, role, birthday, status },
    existingUsers = [],
    editingUserId = null
  ) {
    const errors = [];
    const cleanCode = String(userCode ?? "").trim().toUpperCase();
    const cleanUsername = String(username ?? "").trim();
    const cleanEmail = String(email ?? "").trim();
    const rawPassword = String(password ?? "");
    const cleanBirthday = String(birthday ?? "").trim();

    if (!cleanCode) {
      errors.push("User code không được bỏ trống");
    } else if (
      existingUsers.some(
        (u) =>
          Number(u?.id) !== Number(editingUserId) &&
          String(u?.userCode ?? "").trim().toUpperCase() === cleanCode
      )
    ) {
      errors.push("User code đã tồn tại");
    }

    if (!cleanUsername) {
      errors.push("Username không được bỏ trống");
    }

    if (!cleanEmail) {
      errors.push("Email không được bỏ trống");
    } else if (!isValidEmail(cleanEmail)) {
      errors.push("Email phải đúng định dạng");
    } else if (
      existingUsers.some(
        (u) =>
          Number(u?.id) !== Number(editingUserId) &&
          normalizeEmail(u?.email) === normalizeEmail(cleanEmail)
      )
    ) {
      errors.push("Email đã tồn tại trong hệ thống");
    }

    if (!rawPassword.trim()) {
      errors.push("Mật khẩu không được bỏ trống");
    } else if (rawPassword.length < 8) {
      errors.push("Mật khẩu phải có tối thiểu 8 ký tự");
    }

    if (!cleanBirthday) {
      errors.push("Ngày sinh không được để trống");
    } else if (!isValidDisplayDate(cleanBirthday)) {
      errors.push("Ngày sinh không hợp lệ (DD/MM/YYYY)");
    }

    if (role !== "ADMIN" && role !== "USER") {
      errors.push("Vai trò không hợp lệ");
    }

    if (typeof status !== "boolean") {
      errors.push("Trạng thái không hợp lệ");
    }

    return { valid: errors.length === 0, errors };
  }

  function getCurrentUser(localStore, sessionStore) {
    const lStore = resolveLocalStorage(localStore);
    const sStore = resolveSessionStorage(sessionStore);
    const raw =
      (sStore && sStore.getItem(STORAGE_KEYS.CURRENT_USER)) ||
      (lStore && lStore.getItem(STORAGE_KEYS.CURRENT_USER));
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (_) {
      return null;
    }
  }

  function setCurrentUser(user, remember, localStore, sessionStore) {
    const lStore = resolveLocalStorage(localStore);
    const sStore = resolveSessionStorage(sessionStore);
    const safeSession = {
      id: user.id,
      userCode: user.userCode,
      username: user.username,
      email: user.email,
      role: user.role,
    };
    const serialized = JSON.stringify(safeSession);
    if (remember) {
      if (lStore) {
        lStore.setItem(STORAGE_KEYS.CURRENT_USER, serialized);
        lStore.setItem(STORAGE_KEYS.REMEMBERED_EMAIL, user.email);
      }
      if (sStore) sStore.removeItem(STORAGE_KEYS.CURRENT_USER);
    } else {
      if (sStore) sStore.setItem(STORAGE_KEYS.CURRENT_USER, serialized);
      if (lStore) lStore.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  }

  function clearCurrentUser(localStore, sessionStore) {
    const lStore = resolveLocalStorage(localStore);
    const sStore = resolveSessionStorage(sessionStore);
    if (lStore) lStore.removeItem(STORAGE_KEYS.CURRENT_USER);
    if (sStore) sStore.removeItem(STORAGE_KEYS.CURRENT_USER);
  }

  function setFlashToast(payload, sessionStore) {
    const sStore = resolveSessionStorage(sessionStore);
    if (!sStore || !payload) return;
    sStore.setItem(STORAGE_KEYS.FLASH_TOAST, JSON.stringify(payload));
  }

  function consumeFlashToast(sessionStore) {
    const sStore = resolveSessionStorage(sessionStore);
    if (!sStore) return null;
    const raw = sStore.getItem(STORAGE_KEYS.FLASH_TOAST);
    if (!raw) return null;
    sStore.removeItem(STORAGE_KEYS.FLASH_TOAST);
    try {
      return JSON.parse(raw);
    } catch (_) {
      return null;
    }
  }

  function filterUsersByName(users, query) {
    const list = Array.isArray(users) ? users : [];
    const term = String(query ?? "").trim().toLowerCase();
    if (!term) return list.slice();
    return list.filter((u) => String(u?.username ?? "").toLowerCase().includes(term));
  }

  function paginateItems(items, page = 1, perPage = 5) {
    const list = Array.isArray(items) ? items : [];
    const safePerPage = Math.max(1, Number(perPage) || 5);
    const totalItems = list.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / safePerPage));
    const parsedPage = Math.floor(Number(page) || 1);
    const currentPage = Math.min(Math.max(1, parsedPage), totalPages);
    const start = (currentPage - 1) * safePerPage;
    return {
      items: list.slice(start, start + safePerPage),
      currentPage,
      totalPages,
      totalItems,
      perPage: safePerPage,
    };
  }

  function getPaginationSequence(currentPage, totalPages) {
    const total = Math.max(1, Number(totalPages) || 1);
    const current = Math.min(Math.max(1, Number(currentPage) || 1), total);
    if (total <= 8) {
      return Array.from({ length: total }, (_, idx) => idx + 1);
    }
    if (current <= 4) {
      return [1, 2, 3, 4, 5, 6, 7, "...", total];
    }
    if (current >= total - 3) {
      return [1, "...", total - 4, total - 3, total - 2, total - 1, total];
    }
    return [1, "...", current - 1, current, current + 1, "...", total];
  }

  function buildToastMarkup(type, messages, title) {
    const list = Array.isArray(messages) ? messages : [String(messages ?? "")];
    const cleanLines = list
      .filter((msg) => String(msg ?? "").trim() !== "")
      .map((msg) => `<p class="toast-line">${escapeHtml(msg)}</p>`)
      .join("");

    if (type === "error") {
      const heading = escapeHtml(title || "Error");
      return `
        <div class="toast toast--error" role="alert">
          <div class="toast-icon toast-icon--error" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none">
              <circle cx="12" cy="12" r="10" fill="#dc2626"/>
              <line x1="8" y1="12" x2="16" y2="12" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/>
            </svg>
          </div>
          <div class="toast-content">
            <div class="toast-header">
              <strong class="toast-title">${heading}</strong>
              <button type="button" class="toast-close" aria-label="Close notification">&times;</button>
            </div>
            <div class="toast-messages">${cleanLines}</div>
          </div>
        </div>
      `;
    }

    return `
      <div class="toast toast--success" role="status">
        <div class="toast-icon toast-icon--success" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none">
            <circle cx="12" cy="12" r="10" fill="#16a34a"/>
            <polyline points="8 12.5 11 15.5 16.5 9.5" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <div class="toast-content toast-content--inline">
          <div class="toast-messages">${cleanLines}</div>
          <button type="button" class="toast-close" aria-label="Close notification">&times;</button>
        </div>
      </div>
    `;
  }

  function showToast(type, messages, title, docArg) {
    const doc = docArg || (typeof document !== "undefined" ? document : null);
    if (!doc) return;
    let container = doc.getElementById("toastContainer");
    if (!container) {
      container = doc.createElement("div");
      container.id = "toastContainer";
      container.className = "toast-container";
      doc.body.appendChild(container);
    }
    const wrapper = doc.createElement("div");
    wrapper.innerHTML = buildToastMarkup(type, messages, title).trim();
    const toastEl = wrapper.firstElementChild;
    if (!toastEl) return;

    const closeBtn = toastEl.querySelector(".toast-close");
    if (closeBtn) {
      closeBtn.addEventListener("click", () => toastEl.remove());
    }
    container.appendChild(toastEl);

    if (typeof setTimeout === "function") {
      setTimeout(() => {
        if (toastEl.parentNode) toastEl.remove();
      }, 4500);
    }
  }

  const FALLBACK_HEADER_TEMPLATE = `<header class="app-navbar">
  <a href="{{root}}index.html" class="navbar-brand-box" aria-label="Trello Dashboard Home">
    <svg class="brand-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="4" fill="#0d6efd"/>
      <rect x="6" y="6" width="5" height="12" rx="1.2" fill="#ffffff"/>
      <rect x="13" y="6" width="5" height="7.5" rx="1.2" fill="#ffffff"/>
    </svg>
    <span class="brand-text">Trello</span>
  </a>
  <div class="navbar-spacer">
    <button type="button" class="sidebar-toggle-btn" id="sidebarToggleBtn" aria-label="Toggle navigation menu" aria-expanded="false">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <line x1="3" y1="6" x2="21" y2="6"/>
        <line x1="3" y1="12" x2="21" y2="12"/>
        <line x1="3" y1="18" x2="21" y2="18"/>
      </svg>
    </button>
  </div>
</header>
<div class="sidebar-backdrop" id="sidebarBackdrop"></div>
<aside class="app-sidebar" id="appSidebar" aria-label="Sidebar Navigation">
  <div class="sidebar-section">
    <p class="sidebar-heading">YOUR DASHBOARD</p>
    <nav class="sidebar-nav">
      <a href="{{root}}index.html" class="sidebar-link" data-nav="dashboard">
        <svg class="sidebar-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <line x1="8" y1="6" x2="21" y2="6"/>
          <line x1="8" y1="12" x2="21" y2="12"/>
          <line x1="8" y1="18" x2="21" y2="18"/>
          <line x1="3" y1="6" x2="3.01" y2="6"/>
          <line x1="3" y1="12" x2="3.01" y2="12"/>
          <line x1="3" y1="18" x2="3.01" y2="18"/>
        </svg>
        <span>User dashboard</span>
      </a>
      <a href="{{root}}pages/add-user.html" class="sidebar-link" data-nav="add-user">
        <svg class="sidebar-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
        </svg>
        <span>Add new user</span>
      </a>
    </nav>
  </div>
  <div class="sidebar-divider"></div>
  <div class="sidebar-footer">
    <button type="button" class="sidebar-link sidebar-signout" id="signOutBtn">
      <svg class="sidebar-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M13 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h7"/>
        <path d="M13 4v16"/>
        <path d="M17 9l3 3-3 3"/>
        <line x1="13" y1="12" x2="20" y2="12"/>
      </svg>
      <span>Sign out</span>
    </button>
  </div>
</aside>`;

  const FALLBACK_FOOTER_TEMPLATE = `<footer class="auth-footer">
  <p>&copy; 2025 - Rikkei Education</p>
</footer>`;

  async function loadComponentHtml(componentUrl, fallbackHtml, win) {
    const targetWin = win || (typeof window !== "undefined" ? window : null);
    const canFetch =
      targetWin &&
      typeof targetWin.fetch === "function" &&
      targetWin.location &&
      targetWin.location.protocol !== "file:";
    if (canFetch) {
      try {
        const res = await targetWin.fetch(componentUrl);
        if (res && res.ok) {
          return await res.text();
        }
      } catch (_) {
        // Fallback template ensures file:// and offline tests render identically.
      }
    }
    return fallbackHtml;
  }

  async function renderSharedShell({
    rootPrefix = "./",
    activeNav = "dashboard",
    doc = typeof document !== "undefined" ? document : null,
    win = typeof window !== "undefined" ? window : null,
    onSignOut = null,
  } = {}) {
    if (!doc) return;
    const host = doc.getElementById("appShellHeader");
    if (!host) return;
    const rawHtml = await loadComponentHtml(
      `${rootPrefix}components/header.html`,
      FALLBACK_HEADER_TEMPLATE,
      win
    );
    host.outerHTML = rawHtml.replace(/\{\{root\}\}/g, rootPrefix);

    const activeLink = doc.querySelector(`.sidebar-link[data-nav="${activeNav}"]`);
    if (activeLink) {
      activeLink.classList.add("is-active");
    }

    const sidebar = doc.getElementById("appSidebar");
    const backdrop = doc.getElementById("sidebarBackdrop");
    const toggleBtn = doc.getElementById("sidebarToggleBtn");

    function closeSidebar() {
      if (sidebar) sidebar.classList.remove("is-open");
      if (backdrop) backdrop.classList.remove("is-open");
      if (toggleBtn) toggleBtn.setAttribute("aria-expanded", "false");
    }

    if (toggleBtn && sidebar) {
      toggleBtn.addEventListener("click", () => {
        const nextOpen = !sidebar.classList.contains("is-open");
        sidebar.classList.toggle("is-open", nextOpen);
        if (backdrop) backdrop.classList.toggle("is-open", nextOpen);
        toggleBtn.setAttribute("aria-expanded", String(nextOpen));
      });
    }
    if (backdrop) {
      backdrop.addEventListener("click", closeSidebar);
    }

    const signOutBtn = doc.getElementById("signOutBtn");
    if (signOutBtn) {
      signOutBtn.addEventListener("click", () => {
        if (typeof onSignOut === "function") {
          onSignOut();
        } else {
          clearCurrentUser(win?.localStorage, win?.sessionStorage);
          if (win?.location) {
            win.location.href = `${rootPrefix}pages/login.html`;
          }
        }
      });
    }
  }

  async function renderSharedFooter({
    rootPrefix = "../",
    doc = typeof document !== "undefined" ? document : null,
    win = typeof window !== "undefined" ? window : null,
  } = {}) {
    if (!doc) return;
    const host = doc.getElementById("sharedFooterHost");
    if (!host) return;
    const rawHtml = await loadComponentHtml(
      `${rootPrefix}components/footer.html`,
      FALLBACK_FOOTER_TEMPLATE,
      win
    );
    host.outerHTML = rawHtml;
  }

  return {
    STORAGE_KEYS,
    DEFAULT_USERS,
    initializeUsers,
    getUsers,
    saveUsers,
    normalizeUser,
    generateUniqueUserCode,
    generateNextUserId,
    formatIsoDateToDisplay,
    formatDisplayDateToIso,
    isValidDisplayDate,
    escapeHtml,
    isValidEmail,
    validateRegisterForm,
    validateLoginForm,
    validateUserForm,
    getCurrentUser,
    setCurrentUser,
    clearCurrentUser,
    setFlashToast,
    consumeFlashToast,
    filterUsersByName,
    paginateItems,
    getPaginationSequence,
    buildToastMarkup,
    showToast,
    renderSharedShell,
    renderSharedFooter,
  };
});
