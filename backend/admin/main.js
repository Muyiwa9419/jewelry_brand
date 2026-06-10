
      // ── Config ────────────────────────────────────────────
      const API = "/api"; // Same origin — served by Node

      // ── State ─────────────────────────────────────────────
      let token = localStorage.getItem("maeven_token") || "";
      let products = [];
      let activeFilter = "All";
      let editingId = null;
      let deleteId = null;

      // ── Boot ──────────────────────────────────────────────
      (async function init() {
        if (!token) return;
        // Verify token still valid
        try {
          const r = await apiFetch("/auth/verify");
          if (r.valid) showApp(r.email);
          else token = "";
        } catch {
          token = "";
        }
      })();

      document
        .getElementById("login-password")
        .addEventListener("keydown", (e) => {
          if (e.key === "Enter") doLogin();
        });

      // ── Auth ──────────────────────────────────────────────
      async function doLogin() {
        const email = document.getElementById("login-email").value.trim();
        const password = document.getElementById("login-password").value;
        if (!email || !password) return;
        try {
          const data = await apiFetch("/auth/login", "POST", {
            email,
            password,
          });
          token = data.token;
          localStorage.setItem("maeven_token", token);
          document.getElementById("login-error").style.display = "none";
          showApp(email);
        } catch {
          document.getElementById("login-error").style.display = "block";
        }
      }

      function logout() {
        token = "";
        localStorage.removeItem("maeven_token");
        document.getElementById("app").style.display = "none";
        document.getElementById("login-screen").style.display = "flex";
      }

      function showApp(email) {
        document.getElementById("login-screen").style.display = "none";
        document.getElementById("app").style.display = "block";
        document.getElementById("admin-email-label").textContent = email;
        loadProducts();
      }

      // ── API helper ────────────────────────────────────────
      async function apiFetch(
        path,
        method = "GET",
        body = null,
        isForm = false,
      ) {
        const opts = {
          method,
          headers: { ...(token ? { Authorization: "Bearer " + token } : {}) },
        };
        if (body && !isForm) {
          opts.headers["Content-Type"] = "application/json";
          opts.body = JSON.stringify(body);
        } else if (body && isForm) {
          opts.body = body; // FormData
        }
        const res = await fetch(API + path, opts);
        if (!res.ok) {
          const err = await res
            .json()
            .catch(() => ({ error: "Request failed" }));
          throw new Error(err.error || "Request failed");
        }
        return res.json();
      }

      // ── Products ──────────────────────────────────────────
      async function loadProducts() {
        try {
          products = await apiFetch("/products");
          updateStats();
          renderTable();
        } catch (err) {
          toast("Failed to load products: " + err.message, "error");
        }
      }

      function updateStats() {
        const inStock = products.filter((p) => p.in_stock).length;
        const outStock = products.length - inStock;
        const avg = products.length
          ? Math.round(
              products.reduce((s, p) => s + p.price, 0) / products.length,
            )
          : 0;
        document.getElementById("stat-total").textContent = products.length;
        document.getElementById("stat-instock").textContent = inStock;
        document.getElementById("stat-outstock").textContent = outStock;
        document.getElementById("stat-avg").textContent =
          "₦" + avg.toLocaleString();
      }

      function setFilter(btn, filter) {
        document
          .querySelectorAll(".tab-btn")
          .forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        activeFilter = filter;
        renderTable();
      }

      function renderTable() {
        const q = (
          document.getElementById("search-box").value || ""
        ).toLowerCase();
        const tbody = document.getElementById("product-tbody");

        const filtered = products.filter((p) => {
          const matchCat =
            activeFilter === "All" || p.category === activeFilter;
          const matchQ =
            !q ||
            p.name.toLowerCase().includes(q) ||
            p.material.toLowerCase().includes(q);
          return matchCat && matchQ;
        });

        if (!filtered.length) {
          tbody.innerHTML =
            '<tr><td colspan="7"><div class="empty-state">No products found</div></td></tr>';
          return;
        }

        tbody.innerHTML = filtered
          .map(
            (p) => `
    <tr>
      <td>
        <div class="td-name">${p.name}</div>
      </td>
      <td>${p.category}</td>
      <td><div class="td-material">${p.material}</div></td>
      <td><div class="td-price">₦${Number(p.price).toLocaleString()}</div></td>
      <td>${p.badge ? `<span class="badge">${p.badge}</span>` : '<span style="color:var(--muted);font-size:12px">—</span>'}</td>
      <td>
        <span class="stock-dot ${p.in_stock ? "in" : "out"}"></span>
        ${p.in_stock ? "In Stock" : "Out of Stock"}
      </td>
      <td>
        <div class="actions">
          <button class="btn-edit" onclick="openEdit('${p.id}')">Edit</button>
          <button class="btn-toggle" onclick="toggleStock('${p.id}', ${p.in_stock})">${p.in_stock ? "Hide" : "Show"}</button>
          <button class="btn-delete" onclick="askDelete('${p.id}','${p.name.replace(/'/g, "\\'")}')">Delete</button>
        </div>
      </td>
    </tr>
  `,
          )
          .join("");
      }

      // ── Modal ─────────────────────────────────────────────
      function openModal(product = null) {
        editingId = product ? product.id : null;
        document.getElementById("modal-title").textContent = product
          ? "Edit Product"
          : "Add Product";
        document.getElementById("f-name").value = product?.name || "";
        document.getElementById("f-material").value = product?.material || "";
        document.getElementById("f-price").value = product?.price || "";
        document.getElementById("f-category").value = product?.category || "";
        document.getElementById("f-badge").value = product?.badge || "";
        document.getElementById("f-sort").value = product?.sort_order ?? 0;
        document.getElementById("f-instock").checked = product
          ? product.in_stock
          : true;
        document.getElementById("img-file").value = "";

        // Reset image preview
        const prev = document.getElementById("img-preview");
        const existingImg = prev.querySelector("img");
        if (existingImg) existingImg.remove();
        prev.querySelector(".img-preview-icon").style.display = "block";
        prev.querySelector(".img-preview-label").style.display = "block";

        if (product?.image_url) {
          const img = document.createElement("img");
          img.src = product.image_url;
          prev.appendChild(img);
          prev.querySelector(".img-preview-icon").style.display = "none";
          prev.querySelector(".img-preview-label").style.display = "none";
        }

        document.getElementById("modal").classList.add("open");
      }

      function openEdit(id) {
        const p = products.find((x) => x.id === id);
        if (p) openModal(p);
      }

      function closeModal() {
        document.getElementById("modal").classList.remove("open");
        editingId = null;
      }

      function outsideClose(e) {
        if (e.target === document.getElementById("modal")) closeModal();
      }

      function previewImage(e) {
        const file = e.target.files[0];
        if (!file) return;
        const prev = document.getElementById("img-preview");
        let img = prev.querySelector("img");
        if (!img) {
          img = document.createElement("img");
          prev.appendChild(img);
        }
        img.src = URL.createObjectURL(file);
        prev.querySelector(".img-preview-icon").style.display = "none";
        prev.querySelector(".img-preview-label").style.display = "none";
      }

      async function saveProduct() {
        const name = document.getElementById("f-name").value.trim();
        const material = document.getElementById("f-material").value.trim();
        const price = document.getElementById("f-price").value;
        const category = document.getElementById("f-category").value;
        const badge = document.getElementById("f-badge").value;
        const sort = document.getElementById("f-sort").value;
        const instock = document.getElementById("f-instock").checked;
        const imgFile = document.getElementById("img-file").files[0];

        if (!name || !material || !price || !category) {
          toast("Please fill in all required fields", "error");
          return;
        }

        const form = new FormData();
        form.append("name", name);
        form.append("material", material);
        form.append("price", price);
        form.append("category", category);
        form.append("badge", badge);
        form.append("sort_order", sort || 0);
        form.append("in_stock", instock);
        if (imgFile) form.append("image", imgFile);

        try {
          if (editingId) {
            await apiFetch("/products/" + editingId, "PUT", form, true);
            toast("Product updated ✓", "success");
          } else {
            await apiFetch("/products", "POST", form, true);
            toast("Product added ✓", "success");
          }
          closeModal();
          await loadProducts();
        } catch (err) {
          toast(err.message, "error");
        }
      }

      // ── Stock toggle ──────────────────────────────────────
      async function toggleStock(id, current) {
        const form = new FormData();
        form.append("in_stock", !current);
        try {
          await apiFetch("/products/" + id, "PUT", form, true);
          toast(
            current ? "Product hidden from storefront" : "Product now visible",
            "success",
          );
          await loadProducts();
        } catch (err) {
          toast(err.message, "error");
        }
      }

      // ── Delete ────────────────────────────────────────────
      function askDelete(id, name) {
        deleteId = id;
        document.getElementById("confirm-body").textContent =
          `"${name}" will be permanently removed. This cannot be undone.`;
        document.getElementById("confirm-overlay").classList.add("open");
      }

      function closeConfirm() {
        document.getElementById("confirm-overlay").classList.remove("open");
        deleteId = null;
      }

      async function confirmDelete() {
        if (!deleteId) return;
        try {
          await apiFetch("/products/" + deleteId, "DELETE");
          toast("Product deleted", "success");
          closeConfirm();
          await loadProducts();
        } catch (err) {
          toast(err.message, "error");
          closeConfirm();
        }
      }

      // ── Toast ─────────────────────────────────────────────
      let toastTimer;
      function toast(msg, type = "success") {
        const el = document.getElementById("toast");
        el.textContent = msg;
        el.className = "show " + type;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
          el.className = "";
        }, 3200);
      }
    