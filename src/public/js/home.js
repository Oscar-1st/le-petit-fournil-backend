/* ==========================================================================
   Route: GET /admin (Atelier Home — Seasonal Mood Controller)
   ========================================================================== */

(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const moodGrid = document.getElementById("seasonalMoodGrid");
    if (!moodGrid || !window.AppUI) return;

    const { toast, postJson } = window.AppUI;
    const badge = document.getElementById("activeMoodBadge");
    const buttons = moodGrid.querySelectorAll("[data-mood-key]");

    function setActiveButton(activeKey) {
      buttons.forEach((btn) => {
        const key = btn.getAttribute("data-mood-key");
        btn.classList.toggle("active", key === activeKey);
      });
      if (badge) {
        badge.textContent = `Active: ${String(activeKey).toUpperCase()}`;
      }
      moodGrid.setAttribute("data-current-mood", activeKey);
    }

    moodGrid.addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-mood-key]");
      if (!btn) return;

      const nextMood = btn.getAttribute("data-mood-key");
      const previousMood = moodGrid.getAttribute("data-current-mood") || "auto";
      if (!nextMood || nextMood === previousMood) return;

      setActiveButton(nextMood);

      try {
        await postJson("/admin/bakery/seasonal-mood", {
          seasonalMood: nextMood,
        });
        toast({
          title: "Seasonal Mood Updated",
          message: `Storefront atmosphere switched to ${nextMood.toUpperCase()}.`,
          type: "success",
        });
      } catch (err) {
        setActiveButton(previousMood);
        toast({
          title: "Update failed",
          message: err.message || "Could not update seasonal mood.",
          type: "error",
        });
      }
    });
  });
})();
