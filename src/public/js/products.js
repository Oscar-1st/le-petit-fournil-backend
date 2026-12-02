/* ==========================================================================
   Route: GET /admin/product/all | POST /admin/product/create | POST /admin/product/:id
   ========================================================================== */

(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const productsTable = document.getElementById("productsTable");
    if (!productsTable) return;

    const { toast, confirm: confirmDialog, showInlineAlert, openModal, closeModal, postJson } =
      window.AppUI;

    const createModal = document.getElementById("createProductModal");
    const editModal = document.getElementById("editProductModal");
    const openCreateBtn = document.getElementById("openCreateProductBtn");
    const emptyCreateBtn = document.getElementById("emptyCreateProductBtn");

    if (openCreateBtn) {
      openCreateBtn.addEventListener("click", () => openModal(createModal));
    }
    if (emptyCreateBtn) {
      emptyCreateBtn.addEventListener("click", () => openModal(createModal));
    }

    // Collection -> Toggle Size vs Volume
    function syncSizeVolumeFields(collectionVal, sizeGroup, volumeGroup, sizeSelect, volumeSelect) {
      const isJuice = collectionVal === "JUICE";
      if (sizeGroup) sizeGroup.style.display = isJuice ? "none" : "flex";
      if (volumeGroup) volumeGroup.style.display = isJuice ? "flex" : "none";
      if (sizeSelect) sizeSelect.disabled = isJuice;
      if (volumeSelect) volumeSelect.disabled = !isJuice;
    }

    const createCollection = document.getElementById("createProductCollection");
    const createSizeGroup = document.getElementById("createSizeGroup");
    const createVolumeGroup = document.getElementById("createVolumeGroup");
    const createSizeSelect = document.getElementById("createProductSize");
    const createVolumeSelect = document.getElementById("createProductVolume");

    if (createCollection) {
      const syncCreate = () =>
        syncSizeVolumeFields(
          createCollection.value,
          createSizeGroup,
          createVolumeGroup,
          createSizeSelect,
          createVolumeSelect
        );
      createCollection.addEventListener("change", syncCreate);
      syncCreate();
    }

    // 5-Slot Product Image Previews
    document.querySelectorAll(".upload-slot").forEach((slot) => {
      const input = slot.querySelector('input[type="file"]');
      const preview = slot.querySelector(".preview-img");
      const clearBtn = slot.querySelector(".slot-clear-btn");

      if (input) {
        input.addEventListener("change", () => {
          const file = input.files && input.files[0];
          if (!file) {
            slot.classList.remove("has-file");
            if (preview) preview.src = "";
            return;
          }
          const reader = new FileReader();
          reader.onload = (e) => {
            if (preview) preview.src = e.target.result;
            slot.classList.add("has-file");
          };
          reader.readAsDataURL(file);
        });
      }

      if (clearBtn) {
        clearBtn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (input) input.value = "";
          if (preview) preview.src = "";
          slot.classList.remove("has-file");
        });
      }
    });

    const createProductForm = document.getElementById("createProductForm");
    if (createProductForm) {
      createProductForm.addEventListener("submit", (e) => {
        const fileInputs = createProductForm.querySelectorAll('input[name="productImages"]');
        let totalFiles = 0;
        fileInputs.forEach((inp) => {
          if (inp.files && inp.files.length > 0) totalFiles += inp.files.length;
        });

        if (totalFiles === 0) {
          e.preventDefault();
          showInlineAlert("createProductAlertSlot", {
            title: "Product image required",
            message: "Please attach at least 1 product photo before creating.",
            type: "warning",
          });
          toast({
            title: "Image required",
            message: "Please attach at least 1 product photo.",
            type: "warning",
          });
        }
      });
    }

    // Search & Filters
    const searchInput = document.getElementById("productSearchInput");
    const statusFilter = document.getElementById("productStatusFilter");
    const collectionPills = document.querySelectorAll("[data-collection-filter]");
    let activeCollection = "ALL";

    function filterProductRows() {
      const query = (searchInput?.value || "").trim().toLowerCase();
      const statusVal = statusFilter?.value || "ALL";
      const rows = productsTable.querySelectorAll("tbody tr[data-product-id]");
      let visibleCount = 0;

      rows.forEach((row) => {
        const name = (row.dataset.name || "").toLowerCase();
        const desc = (row.dataset.desc || "").toLowerCase();
        const collection = row.dataset.collection || "";
        const status = row.dataset.status || "";

        const matchQuery = !query || name.includes(query) || desc.includes(query);
        const matchCollection = activeCollection === "ALL" || collection === activeCollection;
        const matchStatus = statusVal === "ALL" || status === statusVal;

        const show = matchQuery && matchCollection && matchStatus;
        row.style.display = show ? "" : "none";
        if (show) visibleCount++;
      });

      const noResultsRow = document.getElementById("noProductsFilterRow");
      if (noResultsRow) {
        noResultsRow.style.display = visibleCount === 0 && rows.length > 0 ? "" : "none";
      }
    }

    if (searchInput) searchInput.addEventListener("input", filterProductRows);
    if (statusFilter) statusFilter.addEventListener("change", filterProductRows);
    collectionPills.forEach((pill) => {
      pill.addEventListener("click", () => {
        collectionPills.forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
        activeCollection = pill.getAttribute("data-collection-filter") || "ALL";
        filterProductRows();
      });
    });

    function recalcProductKPIs() {
      const rows = productsTable.querySelectorAll("tbody tr[data-product-id]");
      let total = 0;
      let active = 0;
      let paused = 0;
      let lowStock = 0;

      rows.forEach((row) => {
        total++;
        const st = row.dataset.status;
        const left = Number(row.dataset.leftCount || 0);
        if (st === "PROCESS") active++;
        if (st === "PAUSE") paused++;
        if (left <= 5 && st !== "DELETE") lowStock++;
      });

      const elTotal = document.getElementById("kpiTotalProducts");
      const elActive = document.getElementById("kpiActiveProducts");
      const elPaused = document.getElementById("kpiPausedProducts");
      const elLow = document.getElementById("kpiLowStock");
      if (elTotal) elTotal.textContent = total;
      if (elActive) elActive.textContent = active;
      if (elPaused) elPaused.textContent = paused;
      if (elLow) elLow.textContent = lowStock;
    }

    // Inline Product Status Update -> POST /admin/product/:id
    productsTable.addEventListener("change", async (e) => {
      const select = e.target.closest(".product-status-select");
      if (!select) return;

      const row = select.closest("tr[data-product-id]");
      const productId = row.dataset.productId;
      const productName = row.dataset.name || "this product";
      const previousStatus = row.dataset.status;
      const newStatus = select.value;

      if (newStatus === "DELETE") {
        const ok = await confirmDialog({
          title: "Mark Product as Deleted?",
          message: `"${productName}" will be marked as DELETE and hidden from active catalog listings.`,
          confirmText: "Yes, Mark Deleted",
          cancelText: "Keep Product",
          variant: "danger",
        });
        if (!ok) {
          select.value = previousStatus;
          return;
        }
      }

      try {
        await postJson(`/admin/product/${productId}`, { productStatus: newStatus });
        row.dataset.status = newStatus;
        select.className = `status-select product-status-select status-${newStatus}`;
        recalcProductKPIs();
        filterProductRows();
        toast({
          title: "Status updated",
          message: `"${productName}" is now set to ${newStatus}.`,
          type: "success",
        });
      } catch (err) {
        select.value = previousStatus;
        toast({
          title: "Update failed",
          message: err.message || "Failed to update product status.",
          type: "error",
        });
      }
    });

    // Edit Product Modal -> POST /admin/product/:id
    const editForm = document.getElementById("editProductForm");
    const editCollection = document.getElementById("editProductCollection");
    const editSizeGroup = document.getElementById("editSizeGroup");
    const editVolumeGroup = document.getElementById("editVolumeGroup");
    const editSizeSelect = document.getElementById("editProductSize");
    const editVolumeSelect = document.getElementById("editProductVolume");

    if (editCollection) {
      editCollection.addEventListener("change", () =>
        syncSizeVolumeFields(
          editCollection.value,
          editSizeGroup,
          editVolumeGroup,
          editSizeSelect,
          editVolumeSelect
        )
      );
    }

    productsTable.addEventListener("click", (e) => {
      const editBtn = e.target.closest("[data-edit-product]");
      if (!editBtn) return;

      const row = editBtn.closest("tr[data-product-id]");
      if (!row) return;

      document.getElementById("editProductId").value = row.dataset.productId;
      document.getElementById("editProductName").value = row.dataset.name || "";
      document.getElementById("editProductPrice").value = row.dataset.price || "0";
      document.getElementById("editProductLeftCount").value = row.dataset.leftCount || "0";
      document.getElementById("editProductCollection").value = row.dataset.collection || "BREAD";
      document.getElementById("editProductSize").value = row.dataset.size || "NORMAL";
      document.getElementById("editProductVolume").value = row.dataset.volume || "1";
      document.getElementById("editProductStatus").value = row.dataset.status || "PAUSE";
      document.getElementById("editProductDesc").value = row.dataset.desc || "";

      syncSizeVolumeFields(
        row.dataset.collection || "BREAD",
        editSizeGroup,
        editVolumeGroup,
        editSizeSelect,
        editVolumeSelect
      );

      const gallery = document.getElementById("editProductGallery");
      if (gallery) {
        gallery.innerHTML = "";
        try {
          const images = JSON.parse(row.dataset.images || "[]");
          images.forEach((imgPath) => {
            const clean = String(imgPath).replace(/\\/g, "/");
            const src = clean.startsWith("/") ? clean : `/${clean}`;
            const img = document.createElement("img");
            img.src = src;
            img.alt = row.dataset.name || "Product";
            gallery.appendChild(img);
          });
        } catch (_) {}
      }

      openModal(editModal);
    });

    if (editForm) {
      editForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const id = document.getElementById("editProductId").value;
        const collection = document.getElementById("editProductCollection").value;
        const nextStatus = document.getElementById("editProductStatus").value;
        const nextName = document.getElementById("editProductName").value.trim();

        if (nextStatus === "DELETE") {
          const ok = await confirmDialog({
            title: "Save Product as Deleted?",
            message: `Confirm saving changes and marking "${nextName}" as DELETE.`,
            confirmText: "Save & Mark Deleted",
            cancelText: "Go Back",
            variant: "danger",
          });
          if (!ok) return;
        }

        const payload = {
          productName: nextName,
          productPrice: Number(document.getElementById("editProductPrice").value),
          productLeftCount: Number(document.getElementById("editProductLeftCount").value),
          productCollection: collection,
          productStatus: nextStatus,
          productDesc: document.getElementById("editProductDesc").value.trim(),
        };

        if (collection === "JUICE") {
          payload.productVolume = Number(document.getElementById("editProductVolume").value);
        } else {
          payload.productSize = document.getElementById("editProductSize").value;
        }

        try {
          const res = await postJson(`/admin/product/${id}`, payload);
          const updated = res.data || payload;
          const row = productsTable.querySelector(`tr[data-product-id="${id}"]`);

          if (row) {
            row.dataset.name = updated.productName ?? payload.productName;
            row.dataset.price = updated.productPrice ?? payload.productPrice;
            row.dataset.leftCount = updated.productLeftCount ?? payload.productLeftCount;
            row.dataset.collection = updated.productCollection ?? payload.productCollection;
            row.dataset.size = updated.productSize ?? row.dataset.size;
            row.dataset.volume = updated.productVolume ?? row.dataset.volume;
            row.dataset.status = updated.productStatus ?? payload.productStatus;
            row.dataset.desc = updated.productDesc ?? payload.productDesc;

            row.querySelector(".js-product-name").textContent = row.dataset.name;
            row.querySelector(".js-product-desc").textContent = row.dataset.desc || "No description";
            row.querySelector(".js-product-collection").textContent = row.dataset.collection;
            row.querySelector(".js-product-variant").textContent =
              row.dataset.collection === "JUICE" ? `${row.dataset.volume} L` : row.dataset.size;
            row.querySelector(".js-product-price").textContent = `$${Number(row.dataset.price).toFixed(2)}`;

            const leftEl = row.querySelector(".js-product-left");
            leftEl.textContent = row.dataset.leftCount;
            leftEl.classList.toggle("badge-stock-low", Number(row.dataset.leftCount) <= 5);

            const statusSelect = row.querySelector(".product-status-select");
            if (statusSelect) {
              statusSelect.value = row.dataset.status;
              statusSelect.className = `status-select product-status-select status-${row.dataset.status}`;
            }
          }

          recalcProductKPIs();
          filterProductRows();
          closeModal(editModal);
          toast({
            title: "Product saved",
            message: `"${row ? row.dataset.name : nextName}" has been updated.`,
            type: "success",
          });
        } catch (err) {
          toast({
            title: "Save failed",
            message: err.message || "Failed to update product.",
            type: "error",
          });
        }
      });
    }
  });
})();
