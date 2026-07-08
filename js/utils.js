/**
 * utils.js — Các hàm tiện ích dùng chung
 * FreelanceBoard (v2 · Blue Edition)
 */

/* ── 1. FORMAT TIỀN ───────────────────────────────────────── */
function formatMoney(amount) {
  if (typeof amount !== "number" || isNaN(amount)) return "—";
  return amount.toLocaleString("vi-VN") + " ₫";
}

/* ── 2. VALIDATE URL ẢNH ──────────────────────────────────── */
function isValidImageUrl(url) {
  if (!url || typeof url !== "string") return false;
  var t = url.trim();
  if (!/^https?:\/\/.+/i.test(t)) return false;
  var imgExt  = /\.(jpg|jpeg|png|gif|webp|svg|avif)(\?.*)?$/i;
  var imgSvc  = /(unsplash|picsum|placeholder|imgur|cloudinary|pravatar|ui-avatars|loremflickr)/i;
  return imgExt.test(t) || imgSvc.test(t);
}

/* ── 3. VALIDATE FORM YÊU CẦU ─────────────────────────────── */
function validateRequestForm(data) {
  var errors = {};
  if (!data.name || data.name.trim().length < 2)
    errors.name = "Họ tên không được để trống (ít nhất 2 ký tự)";
  if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim()))
    errors.email = "Email không hợp lệ";
  if (!data.serviceId || data.serviceId === "")
    errors.serviceId = "Vui lòng chọn dịch vụ";
  if (!data.desc || data.desc.trim().length < 10)
    errors.desc = "Mô tả yêu cầu cần ít nhất 10 ký tự";
  return { valid: Object.keys(errors).length === 0, errors: errors };
}

/* ── 4. VALIDATE FORM DỊCH VỤ ─────────────────────────────── */
function validateServiceForm(data) {
  var errors = {};
  if (!data.title || data.title.trim().length < 3)
    errors.title = "Tên dịch vụ ít nhất 3 ký tự";
  if (!data.category || data.category === "")
    errors.category = "Vui lòng chọn lĩnh vực";
  var price = Number(data.price);
  if (!data.price || isNaN(price) || price <= 0)
    errors.price = "Giá phải là số dương lớn hơn 0";
  if (!data.freelancerId || data.freelancerId === "")
    errors.freelancerId = "Vui lòng chọn freelancer";
  if (!data.image || !isValidImageUrl(data.image))
    errors.image = "URL ảnh không hợp lệ (phải bắt đầu bằng http/https)";
  if (!data.desc || data.desc.trim().length < 10)
    errors.desc = "Mô tả cần ít nhất 10 ký tự";
  return { valid: Object.keys(errors).length === 0, errors: errors };
}

/* ── 5. HIỂN THỊ / XÓA LỖI INLINE ─────────────────────────── */
function showFieldError(fieldId, errorId, msg) {
  var field   = document.getElementById(fieldId);
  var errorEl = document.getElementById(errorId);
  if (field)   field.classList.add("is-invalid");
  if (errorEl) errorEl.textContent = msg;
}

function clearFieldError(fieldId, errorId) {
  var field   = document.getElementById(fieldId);
  var errorEl = document.getElementById(errorId);
  if (field)   field.classList.remove("is-invalid");
  if (errorEl) errorEl.textContent = "";
}

function clearAllErrors(pairs) {
  for (var i = 0; i < pairs.length; i++)
    clearFieldError(pairs[i].fieldId, pairs[i].errorId);
}

/* ── 6. TOAST ─────────────────────────────────────────────── */
function showToast(toastId, bodyId, msg, type) {
  var toastEl = document.getElementById(toastId);
  var bodyEl  = document.getElementById(bodyId);
  if (!toastEl || !bodyEl) return;

  toastEl.className = "toast align-items-center";
  var icons = { success: "✅ ", danger: "❌ ", info: "ℹ️ ", warning: "⚠️ " };
  toastEl.classList.add("toast-" + (type || "info"));
  bodyEl.textContent = (icons[type] || "") + msg;

  var toast = bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 3500 });
  toast.show();
}

/* ── 7. STATUS BADGE ──────────────────────────────────────── */
function getStatusBadge(status) {
  var map = {
    pending:    { cls: "status-pending",    label: "⏳ Chờ xử lý" },
    processing: { cls: "status-processing", label: "🔄 Đang xử lý" },
    done:       { cls: "status-done",       label: "✅ Hoàn thành" },
    rejected:   { cls: "status-rejected",   label: "❌ Từ chối" }
  };
  var item = map[status] || { cls: "status-pending", label: status || "—" };
  return '<span class="request-status-badge ' + item.cls + '">' + item.label + "</span>";
}

/* ── 8. CATEGORY BADGE CLASS ──────────────────────────────── */
function getCategoryBadgeClass(category) {
  var map = {
    "Thiết kế":  "cat-badge-Thiết kế",
    "Lập trình": "cat-badge-Lập trình",
    "Marketing": "cat-badge-Marketing",
    "Viết lách": "cat-badge-Viết lách",
    "Video":     "cat-badge-Video",
    "Dữ liệu":  "cat-badge-Dữ liệu"
  };
  return map[category] || "cat-badge-default";
}

/* ── 9. SKELETON ──────────────────────────────────────────── */
function createSkeletonHTML(count) {
  var html = "";
  for (var i = 0; i < count; i++) {
    html += '<div class="col-sm-6 col-lg-4">' +
      '<div class="skeleton-card">' +
        '<div class="skeleton-img"></div>' +
        '<div class="skeleton-body">' +
          '<div class="skeleton-line w-75"></div>' +
          '<div class="skeleton-line w-50"></div>' +
          '<div class="skeleton-line w-90"></div>' +
          '<div class="skeleton-line w-40"></div>' +
        '</div>' +
      '</div></div>';
  }
  return html;
}

/* ── 10. HELPERS ──────────────────────────────────────────── */
function handleImgError(imgEl) {
  imgEl.onerror = null;
  imgEl.src = "https://ui-avatars.com/api/?name=No+Image&background=f1f5f9&color=94a3b8&size=400";
}

function getFreelancerById(freelancers, id) {
  for (var i = 0; i < freelancers.length; i++) {
    if (String(freelancers[i].id) === String(id)) return freelancers[i];
  }
  return null;
}

function renderStars(rating) {
  var r     = Math.min(5, Math.max(0, Math.round(Number(rating)) || 5));
  var stars = "";
  for (var i = 1; i <= 5; i++) stars += i <= r ? "★" : "☆";
  return '<span class="rating-stars">' + stars + '</span> <small class="text-mid" style="font-size:.75rem;">(' + r + '.0)</small>';
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g,"&amp;").replace(/</g,"&lt;")
    .replace(/>/g,"&gt;").replace(/"/g,"&quot;")
    .replace(/'/g,"&#39;");
}