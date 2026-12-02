/* ==========================================================================
   Le Petit Fournil — Shared Core Scripts (Styled Alerts, Confirms, Navigation)
   ========================================================================== */

(function () {
  "use strict";

  const ICONS = {
    success: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    error: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
    warning: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    info: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
    danger: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>`,
    primary: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  };

  const DEFAULT_TITLES = {
    success: "Success",
    error: "Something went wrong",
    warning: "Attention required",
    info: "Notice",
  };

  // --------------------------------------------------------------------------
  // Rich Toast Notification
  // --------------------------------------------------------------------------
  function toast(input, fallbackType = "success") {
    const container = document.getElementById("toastContainer");
    if (!container) return;

    const opts =
      typeof input === "string"
        ? { message: input, type: fallbackType }
        : input || {};

    const type = ["success", "error", "warning", "info"].includes(opts.type)
      ? opts.type
      : "success";
    const title = opts.title || DEFAULT_TITLES[type];
    const message = opts.message || "";
    const duration = typeof opts.duration === "number" ? opts.duration : 3800;

    const el = document.createElement("div");
    el.className = `toast ${type}`;
    el.setAttribute("role", "status");

    const iconWrap = document.createElement("div");
    iconWrap.className = "toast-icon";
    iconWrap.innerHTML = ICONS[type] || ICONS.info;

    const body = document.createElement("div");
    body.className = "toast-body";

    const titleEl = document.createElement("div");
    titleEl.className = "toast-title";
    titleEl.textContent = title;

    const msgEl = document.createElement("div");
    msgEl.className = "toast-msg";
    msgEl.textContent = message;

    body.appendChild(titleEl);
    if (message) body.appendChild(msgEl);

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "toast-close";
    closeBtn.setAttribute("aria-label", "Dismiss notification");
    closeBtn.innerHTML = "&times;";

    const progress = document.createElement("div");
    progress.className = "toast-progress";
    progress.style.animationDuration = `${duration}ms`;

    el.appendChild(iconWrap);
    el.appendChild(body);
    el.appendChild(closeBtn);
    el.appendChild(progress);
    container.appendChild(el);

    let removed = false;
    function removeToast() {
      if (removed) return;
      removed = true;
      el.style.opacity = "0";
      el.style.transform = "translateY(8px) scale(0.98)";
      el.style.transition = "all 0.18s ease";
      setTimeout(() => el.remove(), 200);
    }

    closeBtn.addEventListener("click", removeToast);
    setTimeout(removeToast, duration);
  }

  // --------------------------------------------------------------------------
  // Styled Inline Alert Banner
  // --------------------------------------------------------------------------
  function showInlineAlert(containerId, opts = {}) {
    const slot = document.getElementById(containerId);
    if (!slot) return;

    const type = ["success", "error", "warning", "info"].includes(opts.type)
      ? opts.type
      : "info";
    const title = opts.title || DEFAULT_TITLES[type];
    const message = opts.message || "";

    slot.innerHTML = "";
    if (!message) return;

    const box = document.createElement("div");
    box.className = `inline-alert ${type}`;
    box.setAttribute("role", "alert");

    const icon = document.createElement("div");
    icon.className = "inline-alert-icon";
    icon.innerHTML = ICONS[type] || ICONS.info;

    const body = document.createElement("div");
    body.className = "inline-alert-body";

    const titleEl = document.createElement("div");
    titleEl.className = "inline-alert-title";
    titleEl.textContent = title;

    const msgEl = document.createElement("div");
    msgEl.className = "inline-alert-msg";
    msgEl.textContent = message;

    body.appendChild(titleEl);
    body.appendChild(msgEl);

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "inline-alert-close";
    closeBtn.setAttribute("aria-label", "Close alert");
    closeBtn.innerHTML = "&times;";
    closeBtn.addEventListener("click", () => {
      slot.innerHTML = "";
    });

    box.appendChild(icon);
    box.appendChild(body);
    box.appendChild(closeBtn);
    slot.appendChild(box);
  }

  // --------------------------------------------------------------------------
  // Styled Confirm & Alert Modal Dialog (Promise-based)
  // --------------------------------------------------------------------------
  function openDialog(opts = {}, isAlertOnly = false) {
    return new Promise((resolve) => {
      const overlay = document.getElementById("appDialogOverlay");
      const iconWrap = document.getElementById("appDialogIcon");
      const titleEl = document.getElementById("appDialogTitle");
      const msgEl = document.getElementById("appDialogMessage");
      const cancelBtn = document.getElementById("appDialogCancelBtn");
      const confirmBtn = document.getElementById("appDialogConfirmBtn");

      if (!overlay || !confirmBtn) {
        resolve(isAlertOnly ? true : window.confirm(opts.message || "Are you sure?"));
        return;
      }

      const variant = opts.variant || (isAlertOnly ? "info" : "warning");
      iconWrap.className = `confirm-icon-wrap ${variant}`;
      iconWrap.innerHTML = ICONS[variant] || ICONS.primary;

      titleEl.textContent = opts.title || (isAlertOnly ? "Notice" : "Confirm Action");
      msgEl.textContent = opts.message || "";

      if (isAlertOnly) {
        cancelBtn.style.display = "none";
        confirmBtn.textContent = opts.buttonText || "OK";
        confirmBtn.className = "btn btn-primary";
      } else {
        cancelBtn.style.display = "inline-flex";
        cancelBtn.textContent = opts.cancelText || "Cancel";
        confirmBtn.textContent = opts.confirmText || "Confirm";
        confirmBtn.className =
          variant === "danger" ? "btn btn-danger" : "btn btn-primary";
      }

      overlay.classList.add("open");
      document.body.style.overflow = "hidden";
      setTimeout(() => confirmBtn.focus(), 20);

      function cleanup(result) {
        overlay.classList.remove("open");
        document.body.style.overflow = "";
        confirmBtn.removeEventListener("click", onConfirm);
        cancelBtn.removeEventListener("click", onCancel);
        overlay.removeEventListener("click", onBackdrop);
        document.removeEventListener("keydown", onKeydown);
        resolve(result);
      }

      function onConfirm() {
        cleanup(true);
      }

      function onCancel() {
        cleanup(false);
      }

      function onBackdrop(e) {
        if (e.target === overlay) cleanup(isAlertOnly ? true : false);
      }

      function onKeydown(e) {
        if (e.key === "Escape") cleanup(isAlertOnly ? true : false);
      }

      confirmBtn.addEventListener("click", onConfirm);
      cancelBtn.addEventListener("click", onCancel);
      overlay.addEventListener("click", onBackdrop);
      document.addEventListener("keydown", onKeydown);
    });
  }

  function confirmDialog(opts) {
    return openDialog(opts, false);
  }

  function alertDialog(opts) {
    return openDialog(opts, true);
  }

  // --------------------------------------------------------------------------
  // Modal Helpers
  // --------------------------------------------------------------------------
  function openModal(modal) {
    if (!modal) return;
    modal.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove("open");
    document.body.style.overflow = "";
  }

  // --------------------------------------------------------------------------
  // Safe JSON Fetch (redirects gracefully if verifyBaker rejects session)
  // --------------------------------------------------------------------------
  async function postJson(url, payload) {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (response.redirected) {
      window.location.replace(response.url);
      throw new Error("Redirecting...");
    }

    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      window.location.replace("/admin/login");
      throw new Error("Session expired. Redirecting to login.");
    }

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.message || "Request failed");
    }
    return result;
  }

  window.AppUI = {
    toast,
    alert: alertDialog,
    confirm: confirmDialog,
    showInlineAlert,
    openModal,
    closeModal,
    postJson,
  };

  // --------------------------------------------------------------------------
  // Shared Bootstrapping
  // --------------------------------------------------------------------------
  document.addEventListener("DOMContentLoaded", () => {
    // 1. Mobile Sidebar Drawer
    const sidebar = document.getElementById("adminSidebar");
    const sidebarBackdrop = document.getElementById("sidebarBackdrop");
    const mobileMenuBtn = document.getElementById("mobileMenuBtn");

    function toggleSidebar(open) {
      if (!sidebar || !sidebarBackdrop) return;
      sidebar.classList.toggle("open", open);
      sidebarBackdrop.classList.toggle("open", open);
    }

    if (mobileMenuBtn) {
      mobileMenuBtn.addEventListener("click", () => toggleSidebar(true));
    }
    if (sidebarBackdrop) {
      sidebarBackdrop.addEventListener("click", () => toggleSidebar(false));
    }

    // 2. Password Visibility Toggles
    document.querySelectorAll("[data-toggle-password]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetId = btn.getAttribute("data-toggle-password");
        const input = document.getElementById(targetId);
        if (!input) return;
        input.type = input.type === "password" ? "text" : "password";
      });
    });

    // 3. Generic Modal Close Handlers
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        closeModal(btn.closest(".modal-overlay"));
      });
    });

    document.querySelectorAll(".modal-overlay:not(.dialog-overlay)").forEach((overlay) => {
      overlay.addEventListener("click", (e) => {
        if (e.target === overlay) closeModal(overlay);
      });
    });

    // 4. Styled Logout Confirmation
    document.querySelectorAll("[data-confirm-logout]").forEach((link) => {
      link.addEventListener("click", async (e) => {
        e.preventDefault();
        const href = link.getAttribute("href");
        const confirmed = await confirmDialog({
          title: "Sign Out of Atelier?",
          message: "Your current admin session will end and you will need to sign in again to manage products or customers.",
          confirmText: "Sign Out",
          cancelText: "Stay Signed In",
          variant: "warning",
        });
        if (confirmed && href) {
          window.location.href = href;
        }
      });
    });

    // 5. Server Redirect Alert Reader (?alert=...&alertType=...)
    const params = new URLSearchParams(window.location.search);
    const alertMsg = params.get("alert");
    const alertType = params.get("alertType") || "info";

    if (alertMsg) {
      if (document.getElementById("pageAlertSlot")) {
        showInlineAlert("pageAlertSlot", {
          message: alertMsg,
          type: alertType,
        });
      }
      toast({
        message: alertMsg,
        type: alertType,
      });

      params.delete("alert");
      params.delete("alertType");
      const cleanQuery = params.toString();
      const newUrl =
        window.location.pathname + (cleanQuery ? `?${cleanQuery}` : "");
      window.history.replaceState({}, document.title, newUrl);
    }
  });
})();
