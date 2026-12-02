/* ==========================================================================
   Route: GET /admin/user/all | POST /admin/user/edit
   ========================================================================== */

(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const usersTable = document.getElementById("usersTable");
    if (!usersTable) return;

    const { toast, confirm: confirmDialog, postJson } = window.AppUI;

    const userSearchInput = document.getElementById("userSearchInput");
    const statusPills = document.querySelectorAll("[data-user-status-filter]");
    let activeUserStatus = "ALL";

    function filterUserRows() {
      const query = (userSearchInput?.value || "").trim().toLowerCase();
      const rows = usersTable.querySelectorAll("tbody tr[data-user-id]");
      let visibleCount = 0;

      rows.forEach((row) => {
        const nick = (row.dataset.nick || "").toLowerCase();
        const phone = (row.dataset.phone || "").toLowerCase();
        const address = (row.dataset.address || "").toLowerCase();
        const status = row.dataset.status || "";

        const matchQuery =
          !query || nick.includes(query) || phone.includes(query) || address.includes(query);
        const matchStatus = activeUserStatus === "ALL" || status === activeUserStatus;

        const show = matchQuery && matchStatus;
        row.style.display = show ? "" : "none";
        if (show) visibleCount++;
      });

      const noResultsRow = document.getElementById("noUsersFilterRow");
      if (noResultsRow) {
        noResultsRow.style.display = visibleCount === 0 && rows.length > 0 ? "" : "none";
      }
    }

    if (userSearchInput) userSearchInput.addEventListener("input", filterUserRows);
    statusPills.forEach((pill) => {
      pill.addEventListener("click", () => {
        statusPills.forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
        activeUserStatus = pill.getAttribute("data-user-status-filter") || "ALL";
        filterUserRows();
      });
    });

    function recalcUserKPIs() {
      const rows = usersTable.querySelectorAll("tbody tr[data-user-id]");
      let total = 0;
      let active = 0;
      let blocked = 0;
      let deleted = 0;

      rows.forEach((row) => {
        total++;
        const st = row.dataset.status;
        if (st === "ACTIVE") active++;
        else if (st === "BLOCK") blocked++;
        else if (st === "DELETE") deleted++;
      });

      const elTotal = document.getElementById("kpiTotalUsers");
      const elActive = document.getElementById("kpiActiveUsers");
      const elBlocked = document.getElementById("kpiBlockedUsers");
      const elDeleted = document.getElementById("kpiDeletedUsers");
      if (elTotal) elTotal.textContent = total;
      if (elActive) elActive.textContent = active;
      if (elBlocked) elBlocked.textContent = blocked;
      if (elDeleted) elDeleted.textContent = deleted;
    }

    // Inline Member Status Update -> POST /admin/user/edit
    usersTable.addEventListener("change", async (e) => {
      const select = e.target.closest(".user-status-select");
      if (!select) return;

      const row = select.closest("tr[data-user-id]");
      const userId = row.dataset.userId;
      const nick = row.dataset.nick || "this customer";
      const previousStatus = row.dataset.status;
      const newStatus = select.value;

      if (newStatus === "BLOCK" || newStatus === "DELETE") {
        const isDelete = newStatus === "DELETE";
        const ok = await confirmDialog({
          title: isDelete ? "Delete Customer Account?" : "Block Customer Access?",
          message: isDelete
            ? `Are you sure you want to mark "${nick}" as DELETE?`
            : `Blocking "${nick}" will prevent them from placing orders or signing in.`,
          confirmText: isDelete ? "Mark Deleted" : "Block Customer",
          cancelText: "Cancel",
          variant: isDelete ? "danger" : "warning",
        });
        if (!ok) {
          select.value = previousStatus;
          return;
        }
      }

      try {
        await postJson("/admin/user/edit", {
          _id: userId,
          memberStatus: newStatus,
        });
        row.dataset.status = newStatus;
        select.className = `status-select user-status-select status-${newStatus}`;
        recalcUserKPIs();
        filterUserRows();
        toast({
          title: "Customer updated",
          message: `${nick} status changed to ${newStatus}.`,
          type: "success",
        });
      } catch (err) {
        select.value = previousStatus;
        toast({
          title: "Update failed",
          message: err.message || "Failed to update user status.",
          type: "error",
        });
      }
    });
  });
})();
