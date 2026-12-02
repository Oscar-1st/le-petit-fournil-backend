/* ==========================================================================
   Route: GET / POST /admin/signup
   ========================================================================== */

(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const signupForm = document.getElementById("signupForm");
    const memberImageInput = document.getElementById("memberImage");
    const memberUploadBox = document.getElementById("memberUploadBox");
    const memberPreviewImg = document.getElementById("memberPreviewImg");
    const memberPreviewPlaceholder = document.getElementById("memberPreviewPlaceholder");
    const memberFileName = document.getElementById("memberFileName");

    if (memberImageInput) {
      memberImageInput.addEventListener("change", () => {
        const file = memberImageInput.files && memberImageInput.files[0];
        if (!file) {
          if (memberPreviewImg) memberPreviewImg.style.display = "none";
          if (memberPreviewPlaceholder) memberPreviewPlaceholder.style.display = "flex";
          if (memberFileName) memberFileName.textContent = "PNG, JPG, JPEG or WEBP";
          if (memberUploadBox) memberUploadBox.classList.remove("has-image");
          return;
        }

        const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
        if (!validTypes.includes(file.type)) {
          window.AppUI.toast({
            title: "Unsupported file format",
            message: "Please choose a JPG, PNG, or WEBP image.",
            type: "error",
          });
          memberImageInput.value = "";
          return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
          if (memberPreviewImg) {
            memberPreviewImg.src = e.target.result;
            memberPreviewImg.style.display = "block";
          }
          if (memberPreviewPlaceholder) {
            memberPreviewPlaceholder.style.display = "none";
          }
          if (memberFileName) {
            memberFileName.textContent = file.name;
          }
          if (memberUploadBox) {
            memberUploadBox.classList.add("has-image");
          }
        };
        reader.readAsDataURL(file);
      });
    }

    if (signupForm) {
      signupForm.addEventListener("submit", (e) => {
        const nick = document.getElementById("signupNick")?.value.trim() || "";
        const phone = document.getElementById("signupPhone")?.value.trim() || "";
        const pw = document.getElementById("memberPassword")?.value || "";
        const confirmPw = document.getElementById("confirmPassword")?.value || "";
        const hasFile =
          memberImageInput && memberImageInput.files && memberImageInput.files.length > 0;

        if (!hasFile) {
          e.preventDefault();
          window.AppUI.showInlineAlert("pageAlertSlot", {
            title: "Bakery image required",
            message: "Please upload a storefront or profile photo before registering.",
            type: "warning",
          });
          return;
        }

        if (!nick || !phone || !pw) {
          e.preventDefault();
          window.AppUI.showInlineAlert("pageAlertSlot", {
            title: "Incomplete form",
            message: "Please fill out all required fields marked with *.",
            type: "warning",
          });
          return;
        }

        if (pw !== confirmPw) {
          e.preventDefault();
          window.AppUI.showInlineAlert("pageAlertSlot", {
            title: "Password mismatch",
            message: "Your password and confirmation password do not match.",
            type: "error",
          });
        }
      });
    }
  });
})();
