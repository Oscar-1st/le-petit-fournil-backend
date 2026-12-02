/* ==========================================================================
   Route: GET / POST /admin/login
   ========================================================================== */

(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const loginForm = document.getElementById("loginForm");
    if (!loginForm) return;

    loginForm.addEventListener("submit", (e) => {
      const nick = document.getElementById("memberNick")?.value.trim() || "";
      const password = document.getElementById("loginPassword")?.value || "";

      if (!nick || !password) {
        e.preventDefault();
        window.AppUI.showInlineAlert("pageAlertSlot", {
          title: "Missing credentials",
          message: "Please enter both your bakery nickname and password.",
          type: "warning",
        });
      }
    });
  });
})();
