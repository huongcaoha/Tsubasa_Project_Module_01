(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.TsubasaApp = api;
  }
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  function clearErrorToasts(doc) {
    const container = doc.getElementById("toastContainer");
    if (!container) return;
    const errors = container.querySelectorAll
      ? container.querySelectorAll(".toast--error")
      : [];
    for (const el of Array.from(errors)) {
      el.remove();
    }
  }

  function formatTodayDisplay() {
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, "0");
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const yyyy = String(now.getFullYear());
    return `${dd}/${mm}/${yyyy}`;
  }

  function initRegisterPage(doc, win, utils) {
    utils.initializeUsers(win.localStorage);
    if (typeof utils.renderSharedFooter === "function") {
      utils.renderSharedFooter({ rootPrefix: "../", doc, win });
    }

    const form = doc.getElementById("registerForm");
    if (!form) return;

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      clearErrorToasts(doc);

      const email = doc.getElementById("emailInput")?.value ?? "";
      const username = doc.getElementById("usernameInput")?.value ?? "";
      const password = doc.getElementById("passwordInput")?.value ?? "";

      const users = utils.getUsers(win.localStorage);
      const validation = utils.validateRegisterForm(
        { email, username, password },
        users
      );

      if (!validation.valid) {
        utils.showToast("error", validation.errors, "Error", doc);
        return;
      }

      const newUser = utils.normalizeUser({
        id: utils.generateNextUserId(users),
        userCode: utils.generateUniqueUserCode(users),
        username: username.trim(),
        email: email.trim(),
        password,
        role: "USER",
        status: true,
        birthday: formatTodayDisplay(),
        description: "",
      });

      users.push(newUser);
      utils.saveUsers(users, win.localStorage);
      utils.setFlashToast(
        { type: "success", messages: ["Đăng ký tài khoản thành công"] },
        win.sessionStorage
      );
      win.location.href = "./login.html";
    });
  }

  function initLoginPage(doc, win, utils) {
    utils.initializeUsers(win.localStorage);
    if (typeof utils.renderSharedFooter === "function") {
      utils.renderSharedFooter({ rootPrefix: "../", doc, win });
    }

    const flash = utils.consumeFlashToast(win.sessionStorage);
    if (flash && flash.messages) {
      utils.showToast(flash.type || "success", flash.messages, flash.title, doc);
    }

    const emailInput = doc.getElementById("emailInput");
    const rememberCheckbox = doc.getElementById("rememberMeCheckbox");
    const remembered = win.localStorage.getItem(utils.STORAGE_KEYS.REMEMBERED_EMAIL);
    if (remembered && emailInput) {
      emailInput.value = remembered;
      if (rememberCheckbox) rememberCheckbox.checked = true;
    }

    const form = doc.getElementById("loginForm");
    if (!form) return;

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      clearErrorToasts(doc);

      const email = emailInput?.value ?? "";
      const password = doc.getElementById("passwordInput")?.value ?? "";
      const rememberMe = Boolean(rememberCheckbox?.checked);

      const users = utils.getUsers(win.localStorage);
      const validation = utils.validateLoginForm({ email, password }, users);

      if (!validation.valid || !validation.user) {
        utils.showToast("error", validation.errors, "Error", doc);
        return;
      }

      if (!rememberMe) {
        win.localStorage.removeItem(utils.STORAGE_KEYS.REMEMBERED_EMAIL);
      }

      utils.setCurrentUser(
        validation.user,
        rememberMe,
        win.localStorage,
        win.sessionStorage
      );
      utils.setFlashToast(
        { type: "success", messages: ["Đăng nhập thành công"] },
        win.sessionStorage
      );
      win.location.href = "../index.html";
    });
  }

  function renderUsersTableRows(tbody, users, utils) {
    if (!tbody) return;
    if (!users || users.length === 0) {
      tbody.innerHTML =
        '<tr><td colspan="7" class="table-empty-cell">Không tìm thấy người dùng phù hợp.</td></tr>';
      return;
    }

    tbody.innerHTML = users
      .map((u) => {
        const statusClass = u.status ? "status-pill--active" : "status-pill--inactive";
        const statusLabel = u.status ? "Active" : "Deactivate";
        return `
          <tr>
            <td>${utils.escapeHtml(u.userCode)}</td>
            <td>${utils.escapeHtml(u.username)}</td>
            <td>${utils.escapeHtml(u.email)}</td>
            <td>${utils.escapeHtml(u.role)}</td>
            <td>${utils.escapeHtml(u.birthday)}</td>
            <td>
              <span class="status-pill ${statusClass}">
                <span class="status-dot" aria-hidden="true"></span>
                <span>${statusLabel}</span>
              </span>
            </td>
            <td>
              <div class="action-group">
                <button type="button" class="action-btn action-btn--delete" data-action="delete" data-id="${u.id}" title="Delete user" aria-label="Delete ${utils.escapeHtml(u.username)}">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <polyline points="3 6 5 6 21 6"/>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                    <line x1="10" y1="11" x2="10" y2="17"/>
                    <line x1="14" y1="11" x2="14" y2="17"/>
                  </svg>
                </button>
                <button type="button" class="action-btn action-btn--edit" data-action="edit" data-id="${u.id}" title="Edit user" aria-label="Edit ${utils.escapeHtml(u.username)}">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/>
                  </svg>
                </button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  function renderPagination(container, currentPage, totalPages, utils) {
    if (!container) return;
    if (totalPages <= 0) {
      container.innerHTML = "";
      return;
    }
    const sequence = utils.getPaginationSequence(currentPage, totalPages);
    const prevDisabled = currentPage <= 1 ? "disabled" : "";
    const nextDisabled = currentPage >= totalPages ? "disabled" : "";

    const parts = [
      `<button type="button" class="page-btn" data-page="${currentPage - 1}" aria-label="Previous page" ${prevDisabled}>&larr;</button>`,
    ];

    for (const item of sequence) {
      if (item === "...") {
        parts.push('<span class="page-btn page-ellipsis" aria-hidden="true">...</span>');
      } else {
        const activeClass = item === currentPage ? " is-active" : "";
        parts.push(
          `<button type="button" class="page-btn${activeClass}" data-page="${item}" aria-label="Page ${item}" ${
            item === currentPage ? 'aria-current="page"' : ""
          }>${item}</button>`
        );
      }
    }

    parts.push(
      `<button type="button" class="page-btn" data-page="${currentPage + 1}" aria-label="Next page" ${nextDisabled}>&rarr;</button>`
    );

    container.innerHTML = parts.join("");
  }

  async function initDashboardPage(doc, win, utils) {
    const currentUser = utils.getCurrentUser(win.localStorage, win.sessionStorage);
    if (!currentUser) {
      win.location.href = "./pages/login.html";
      return;
    }

    utils.initializeUsers(win.localStorage);
    const shellPromise = utils.renderSharedShell({
      rootPrefix: "./",
      activeNav: "dashboard",
      doc,
      win,
    });

    const flash = utils.consumeFlashToast(win.sessionStorage);
    if (flash && flash.messages) {
      utils.showToast(flash.type || "success", flash.messages, flash.title, doc);
    }

    const searchInput = doc.getElementById("searchInput");
    const searchBtn = doc.getElementById("searchBtn");
    const tbody = doc.getElementById("usersTableBody");
    const paginationContainer = doc.getElementById("paginationContainer");
    const deleteModal = doc.getElementById("deleteModal");
    const deleteModalMessage = doc.getElementById("deleteModalMessage");
    const cancelDeleteBtn = doc.getElementById("cancelDeleteBtn");
    const confirmDeleteBtn = doc.getElementById("confirmDeleteBtn");

    let currentPage = 1;
    let searchQuery = "";
    let pendingDeleteId = null;

    function render() {
      const allUsers = utils.getUsers(win.localStorage);
      const filtered = utils.filterUsersByName(allUsers, searchQuery);
      const paged = utils.paginateItems(filtered, currentPage, 5);
      currentPage = paged.currentPage;

      renderUsersTableRows(tbody, paged.items, utils);
      renderPagination(paginationContainer, paged.currentPage, paged.totalPages, utils);
    }

    function openDeleteModal(userId) {
      const users = utils.getUsers(win.localStorage);
      const target = users.find((u) => Number(u.id) === Number(userId));
      if (!target) return;
      pendingDeleteId = Number(target.id);
      if (deleteModalMessage) {
        deleteModalMessage.textContent = `Bạn có chắc chắn muốn xoá người dùng "${target.username}" (${target.userCode}) không?`;
      }
      if (deleteModal) deleteModal.classList.add("is-open");
    }

    function closeDeleteModal() {
      pendingDeleteId = null;
      if (deleteModal) deleteModal.classList.remove("is-open");
    }

    if (searchInput) {
      searchInput.addEventListener("input", () => {
        searchQuery = searchInput.value;
        currentPage = 1;
        render();
      });
    }

    if (searchBtn) {
      searchBtn.addEventListener("click", () => {
        searchQuery = searchInput?.value ?? "";
        currentPage = 1;
        render();
      });
    }

    if (tbody) {
      tbody.addEventListener("click", (event) => {
        const btn = event.target?.closest
          ? event.target.closest("button[data-action]")
          : null;
        if (!btn) return;
        const action = btn.dataset?.action;
        const userId = Number(btn.dataset?.id);
        if (!userId) return;

        if (action === "delete") {
          openDeleteModal(userId);
        } else if (action === "edit") {
          win.location.href = `./pages/edit-user.html?id=${userId}`;
        }
      });
    }

    if (paginationContainer) {
      paginationContainer.addEventListener("click", (event) => {
        const btn = event.target?.closest
          ? event.target.closest("button[data-page]")
          : null;
        if (!btn || btn.disabled) return;
        const nextPage = Number(btn.dataset?.page);
        if (!Number.isFinite(nextPage) || nextPage < 1) return;
        currentPage = nextPage;
        render();
      });
    }

    if (cancelDeleteBtn) {
      cancelDeleteBtn.addEventListener("click", closeDeleteModal);
    }
    if (deleteModal) {
      deleteModal.addEventListener("click", (event) => {
        if (event.target === deleteModal) closeDeleteModal();
      });
    }
    if (confirmDeleteBtn) {
      confirmDeleteBtn.addEventListener("click", () => {
        if (pendingDeleteId === null) return;
        const users = utils.getUsers(win.localStorage);
        const remaining = users.filter((u) => Number(u.id) !== pendingDeleteId);
        utils.saveUsers(remaining, win.localStorage);
        closeDeleteModal();
        render();
        utils.showToast("success", ["Xoá người dùng thành công"], null, doc);
      });
    }

    render();
    await shellPromise;
  }

  function bindBirthdayPicker(doc, utils) {
    const textInput = doc.getElementById("birthdayInput");
    const dateInput = doc.getElementById("birthdayPickerInput");
    const pickerBtn = doc.getElementById("birthdayPickerBtn");
    if (!textInput || !dateInput) return;

    if (pickerBtn) {
      pickerBtn.addEventListener("click", () => {
        const iso = utils.formatDisplayDateToIso(textInput.value);
        if (iso) dateInput.value = iso;
        if (typeof dateInput.showPicker === "function") {
          dateInput.showPicker();
        } else if (typeof dateInput.click === "function") {
          dateInput.click();
        }
      });
    }

    dateInput.addEventListener("change", () => {
      const display = utils.formatIsoDateToDisplay(dateInput.value);
      if (display) textInput.value = display;
    });
  }

  function readUserFormValues(doc) {
    const statusInactive = Boolean(doc.getElementById("statusInactiveRadio")?.checked);
    const statusActive = doc.getElementById("statusActiveRadio")?.checked;
    const status = statusInactive ? false : statusActive !== false;

    return {
      userCode: doc.getElementById("userCodeInput")?.value ?? "",
      username: doc.getElementById("usernameInput")?.value ?? "",
      email: doc.getElementById("emailInput")?.value ?? "",
      password: doc.getElementById("passwordInput")?.value ?? "",
      role: doc.getElementById("roleSelect")?.value || "USER",
      birthday: (doc.getElementById("birthdayInput")?.value ?? "").trim(),
      status,
      description: doc.getElementById("descriptionInput")?.value ?? "",
    };
  }

  async function initUserFormPage({ mode, doc, win, utils }) {
    const currentUser = utils.getCurrentUser(win.localStorage, win.sessionStorage);
    if (!currentUser) {
      win.location.href = "./login.html";
      return;
    }

    utils.initializeUsers(win.localStorage);
    const shellPromise = utils.renderSharedShell({
      rootPrefix: "../",
      activeNav: mode === "add" ? "add-user" : "dashboard",
      doc,
      win,
    });

    bindBirthdayPicker(doc, utils);

    const backBtn = doc.getElementById("backBtn");
    if (backBtn) {
      backBtn.addEventListener("click", () => {
        win.location.href = "../index.html";
      });
    }

    const userCodeInput = doc.getElementById("userCodeInput");
    const usernameInput = doc.getElementById("usernameInput");
    const emailInput = doc.getElementById("emailInput");
    const passwordInput = doc.getElementById("passwordInput");
    const roleSelect = doc.getElementById("roleSelect");
    const birthdayInput = doc.getElementById("birthdayInput");
    const statusActiveRadio = doc.getElementById("statusActiveRadio");
    const statusInactiveRadio = doc.getElementById("statusInactiveRadio");
    const descriptionInput = doc.getElementById("descriptionInput");
    const form = doc.getElementById("userForm");

    let editingId = null;

    if (mode === "add") {
      const users = utils.getUsers(win.localStorage);
      if (userCodeInput) {
        userCodeInput.value = utils.generateUniqueUserCode(users);
      }
      if (statusActiveRadio) statusActiveRadio.checked = true;
      if (statusInactiveRadio) statusInactiveRadio.checked = false;
      if (roleSelect && !roleSelect.value) roleSelect.value = "USER";
      if (birthdayInput && !birthdayInput.value) birthdayInput.value = "31/01/1995";
    } else {
      const params = new URLSearchParams(win.location.search || "");
      const targetId = Number(params.get("id"));
      const users = utils.getUsers(win.localStorage);
      const targetUser = users.find((u) => Number(u.id) === targetId);
      if (!targetUser) {
        utils.setFlashToast(
          { type: "error", title: "Error", messages: ["Không tìm thấy người dùng cần chỉnh sửa"] },
          win.sessionStorage
        );
        win.location.href = "../index.html";
        return;
      }

      editingId = Number(targetUser.id);
      const others = users.filter((u) => Number(u.id) !== editingId);
      const safeCode =
        targetUser.userCode &&
        !others.some(
          (u) => String(u.userCode ?? "").toUpperCase() === targetUser.userCode.toUpperCase()
        )
          ? targetUser.userCode
          : utils.generateUniqueUserCode(others);

      if (userCodeInput) userCodeInput.value = safeCode;
      if (usernameInput) usernameInput.value = targetUser.username;
      if (emailInput) emailInput.value = targetUser.email;
      if (passwordInput) passwordInput.value = targetUser.password;
      if (roleSelect) roleSelect.value = targetUser.role;
      if (birthdayInput) birthdayInput.value = targetUser.birthday;
      if (statusActiveRadio) statusActiveRadio.checked = Boolean(targetUser.status);
      if (statusInactiveRadio) statusInactiveRadio.checked = !targetUser.status;
      if (descriptionInput) descriptionInput.value = targetUser.description || "";
    }

    if (!form) return;

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      clearErrorToasts(doc);

      const users = utils.getUsers(win.localStorage);
      const values = readUserFormValues(doc);

      if (mode === "add") {
        const duplicateCode = users.some(
          (u) =>
            String(u.userCode ?? "").trim().toUpperCase() ===
            values.userCode.trim().toUpperCase()
        );
        if (!values.userCode.trim() || duplicateCode) {
          values.userCode = utils.generateUniqueUserCode(users);
          if (userCodeInput) userCodeInput.value = values.userCode;
        }
      }

      const validation = utils.validateUserForm(values, users, editingId);
      if (!validation.valid) {
        utils.showToast("error", validation.errors, "Error", doc);
        return;
      }

      if (mode === "add") {
        const newUser = utils.normalizeUser({
          id: utils.generateNextUserId(users),
          userCode: values.userCode.trim().toUpperCase(),
          username: values.username.trim(),
          email: values.email.trim(),
          password: values.password,
          role: values.role,
          status: values.status,
          birthday: values.birthday,
          description: values.description.trim(),
        });
        users.push(newUser);
        utils.saveUsers(users, win.localStorage);
        utils.setFlashToast(
          { type: "success", messages: ["Thêm mới người dùng thành công"] },
          win.sessionStorage
        );
      } else {
        const updatedList = users.map((u) => {
          if (Number(u.id) !== editingId) return u;
          return utils.normalizeUser({
            id: editingId,
            userCode: values.userCode.trim().toUpperCase(),
            username: values.username.trim(),
            email: values.email.trim(),
            password: values.password,
            role: values.role,
            status: values.status,
            birthday: values.birthday,
            description: values.description.trim(),
          });
        });
        utils.saveUsers(updatedList, win.localStorage);
        utils.setFlashToast(
          { type: "success", messages: ["Cập nhật người dùng thành công"] },
          win.sessionStorage
        );
      }

      win.location.href = "../index.html";
    });
    await shellPromise;
  }

  async function initAddUserPage(doc, win, utils) {
    return initUserFormPage({ mode: "add", doc, win, utils });
  }

  async function initEditUserPage(doc, win, utils) {
    return initUserFormPage({ mode: "edit", doc, win, utils });
  }

  function bootstrapPage() {
    if (typeof document === "undefined" || typeof window === "undefined") return;
    const utils = window.TsubasaUtils;
    if (!utils) return;
    const page = document.body?.dataset?.page;
    if (page === "register") initRegisterPage(document, window, utils);
    else if (page === "login") initLoginPage(document, window, utils);
    else if (page === "dashboard") initDashboardPage(document, window, utils);
    else if (page === "add-user") initAddUserPage(document, window, utils);
    else if (page === "edit-user") initEditUserPage(document, window, utils);
  }

  const api = {
    initRegisterPage,
    initLoginPage,
    initDashboardPage,
    initAddUserPage,
    initEditUserPage,
    bootstrapPage,
  };

  if (typeof document !== "undefined") {
    document.addEventListener("DOMContentLoaded", bootstrapPage);
  }

  return api;
});
