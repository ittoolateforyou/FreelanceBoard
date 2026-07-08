/**
 * admin.js — Logic bảng điều khiển admin
 * FreelanceBoard v2
 */

var adminState = {
  services: [],
  requests: [],
  freelancers: [],
  filteredServices: [],
  activeTab: "services",
  requestFilter: "",
  deleteServiceId: null,
  editingServiceId: null
};

document.addEventListener("DOMContentLoaded", function () {
  initAdminPage();
});

function initAdminPage() {
  var user = getCurrentUser();
  if (!user || user.role !== "admin") {
    window.location.href = "index.html";
    return;
  }

  bindAdminEvents();
  renderAdminUserBar(user);
  loadAdminData();
}

function bindAdminEvents() {
  var sidebarLinks = document.querySelectorAll(".sidebar-link");
  for (var i = 0; i < sidebarLinks.length; i++) {
    sidebarLinks[i].addEventListener("click", function (e) {
      e.preventDefault();
      switchAdminTab(this.getAttribute("data-tab"));
    });
  }

  var mobileBtns = document.querySelectorAll(".active-tab-btn");
  for (var j = 0; j < mobileBtns.length; j++) {
    mobileBtns[j].addEventListener("click", function () {
      switchAdminTab(this.getAttribute("data-tab"));
    });
  }

  var searchEl = document.getElementById("adminSearchService");
  if (searchEl) {
    searchEl.addEventListener("input", applyServiceSearch);
  }

  var addBtn = document.getElementById("addServiceBtn");
  if (addBtn) {
    addBtn.addEventListener("click", function () {
      resetServiceForm();
    });
  }

  var saveBtn = document.getElementById("saveServiceBtn");
  if (saveBtn) {
    saveBtn.addEventListener("click", handleSaveService);
  }

  var confirmDeleteBtn = document.getElementById("confirmDeleteBtn");
  if (confirmDeleteBtn) {
    confirmDeleteBtn.addEventListener("click", handleDeleteServiceConfirm);
  }

  var retryServices = document.getElementById("retryAdminServices");
  if (retryServices) {
    retryServices.addEventListener("click", loadAdminData);
  }

  var logoutBtn = document.getElementById("adminLogoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", function (e) {
      e.preventDefault();
      clearCurrentUser();
      window.location.href = "index.html";
    });
  }

  var statusFilters = document.querySelectorAll(".status-filter");
  for (var k = 0; k < statusFilters.length; k++) {
    statusFilters[k].addEventListener("click", function () {
      document.querySelectorAll(".status-filter").forEach(function (btn) {
        btn.classList.remove("active");
        btn.classList.remove("btn-outline-secondary");
        btn.classList.add("btn-outline-secondary");
      });
      this.classList.add("active");
      this.classList.remove("btn-outline-secondary");
      adminState.requestFilter = this.getAttribute("data-status") || "";
      renderRequests();
    });
  }
}

function renderAdminUserBar(user) {
  var avatarEl = document.getElementById("adminNavAvatar");
  var nameEl = document.getElementById("adminNavName");
  if (avatarEl) {
    avatarEl.src = user.avatar || "https://ui-avatars.com/api/?name=" + encodeURIComponent((user.lastName || "") + " " + (user.firstName || "")) + "&background=2563eb&color=fff&size=128";
  }
  if (nameEl) {
    nameEl.textContent = user.firstName || user.email;
  }
}

function loadAdminData() {
  showAdminLoading("services");
  showAdminLoading("requests");
  showAdminLoading("freelancers");

  Promise.all([
    getAllServices(),
    getAllRequests(),
    getAllFreelancers()
  ]).then(function (results) {
    adminState.services = Array.isArray(results[0]) ? results[0] : [];
    adminState.requests = Array.isArray(results[1]) ? results[1] : [];
    adminState.freelancers = Array.isArray(results[2]) ? results[2] : [];
    adminState.filteredServices = adminState.services.slice();

    renderStats();
    populateFreelancerSelect();
    renderServices();
    renderRequests();
    renderFreelancers();
    hideAdminLoading("services");
    hideAdminLoading("requests");
    hideAdminLoading("freelancers");
  }).catch(function (err) {
    showAdminError("services", "Không thể tải dữ liệu: " + err.message);
    showAdminError("requests", "Không thể tải dữ liệu: " + err.message);
    showAdminError("freelancers", "Không thể tải dữ liệu: " + err.message);
  });
}

function showAdminLoading(kind) {
  var loadingEl = document.getElementById(kind === "services" ? "adminServicesLoading" : kind === "requests" ? "adminRequestsLoading" : "adminFreelancersLoading");
  var containerEl = kind === "services" ? document.getElementById("adminServicesTableWrap") : kind === "requests" ? document.getElementById("adminRequestsContainer") : document.getElementById("adminFreelancersGrid");
  if (loadingEl) loadingEl.classList.remove("d-none");
  if (containerEl) containerEl.classList.add("d-none");
}

function hideAdminLoading(kind) {
  var loadingEl = document.getElementById(kind === "services" ? "adminServicesLoading" : kind === "requests" ? "adminRequestsLoading" : "adminFreelancersLoading");
  var containerEl = kind === "services" ? document.getElementById("adminServicesTableWrap") : kind === "requests" ? document.getElementById("adminRequestsContainer") : document.getElementById("adminFreelancersGrid");
  if (loadingEl) loadingEl.classList.add("d-none");
  if (containerEl) containerEl.classList.remove("d-none");
}

function showAdminError(kind, msg) {
  var errorEl = document.getElementById(kind === "services" ? "adminServicesError" : kind === "requests" ? "adminRequestsError" : "adminFreelancersError");
  var msgEl = document.getElementById(kind === "services" ? "adminServicesErrorMsg" : kind === "requests" ? "adminRequestsErrorMsg" : "adminFreelancersErrorMsg");
  if (errorEl) errorEl.classList.remove("d-none");
  if (msgEl) msgEl.textContent = msg;
}

function renderStats() {
  var totalServices = document.getElementById("totalServices");
  var totalRequests = document.getElementById("totalRequests");
  var totalFreelancers = document.getElementById("totalFreelancers");
  var sidebarServiceCount = document.getElementById("sidebarServiceCount");
  var sidebarRequestCount = document.getElementById("sidebarRequestCount");

  if (totalServices) totalServices.textContent = adminState.services.length;
  if (totalRequests) totalRequests.textContent = adminState.requests.length;
  if (totalFreelancers) totalFreelancers.textContent = adminState.freelancers.length;
  if (sidebarServiceCount) sidebarServiceCount.textContent = adminState.services.length;
  if (sidebarRequestCount) sidebarRequestCount.textContent = adminState.requests.length;
}

function renderServices() {
  var tbody = document.getElementById("adminServicesTbody");
  if (!tbody) return;

  tbody.innerHTML = "";

  if (adminState.filteredServices.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="text-center text-mid py-4">Không có dịch vụ nào</td></tr>';
    return;
  }

  for (var i = 0; i < adminState.filteredServices.length; i++) {
    var svc = adminState.filteredServices[i];
    var freelancer = findFreelancerById(svc.freelancerId);
    var row = document.createElement("tr");
    row.innerHTML = '' +
      '<td>' + (i + 1) + '</td>' +
      '<td>' +
        '<div class="fw-semibold">' + escapeHtml(svc.title || "") + '</div>' +
        '<div class="small text-mid">' + escapeHtml(svc.category || "") + '</div>' +
      '</td>' +
      '<td>' + escapeHtml(freelancer ? freelancer.name : "—") + '</td>' +
      '<td><span class="service-card-category ' + getCategoryBadgeClass(svc.category) + '">' + escapeHtml(svc.category || "Khác") + '</span></td>' +
      '<td>' + formatMoney(Number(svc.price || 0)) + '</td>' +
      '<td class="text-center">' +
        '<button class="btn btn-sm btn-outline-secondary me-1" data-action="edit" data-id="' + svc.id + '"><i class="bi bi-pencil"></i></button>' +
        '<button class="btn btn-sm btn-outline-danger" data-action="delete" data-id="' + svc.id + '"><i class="bi bi-trash"></i></button>' +
      '</td>';
    tbody.appendChild(row);
  }

  tbody.querySelectorAll("button[data-action='edit']").forEach(function (btn) {
    btn.addEventListener("click", function () {
      openEditServiceModal(this.getAttribute("data-id"));
    });
  });

  tbody.querySelectorAll("button[data-action='delete']").forEach(function (btn) {
    btn.addEventListener("click", function () {
      openDeleteModal(this.getAttribute("data-id"));
    });
  });
}

function renderRequests() {
  var grid = document.getElementById("requestsGrid");
  var empty = document.getElementById("requestsEmpty");
  if (!grid) return;

  var filtered = adminState.requests.filter(function (item) {
    if (!adminState.requestFilter) return true;
    return String(item.status || "pending") === String(adminState.requestFilter);
  });

  if (filtered.length === 0) {
    grid.innerHTML = "";
    if (empty) empty.classList.remove("d-none");
    return;
  }

  if (empty) empty.classList.add("d-none");

  grid.innerHTML = "";
  for (var i = 0; i < filtered.length; i++) {
    var req = filtered[i];
    var card = document.createElement("div");
    card.className = "col-12 col-lg-6";
    card.innerHTML = '' +
      '<div class="request-card p-3 rounded-3 border h-100">' +
        '<div class="d-flex justify-content-between align-items-start gap-3 mb-2">' +
          '<div>' +
            '<div class="fw-bold">' + escapeHtml(req.customerName || "Khách hàng") + '</div>' +
            '<div class="small text-mid">' + escapeHtml(req.customerEmail || "") + '</div>' +
          '</div>' +
          '<div>' + getStatusBadge(req.status || "pending") + '</div>' +
        '</div>' +
        '<div class="small text-mid mb-2">Dịch vụ: ' + escapeHtml(req.serviceName || "—") + '</div>' +
        '<p class="small mb-3">' + escapeHtml(req.description || "") + '</p>' +
        '<div class="d-flex flex-wrap gap-2">' +
          '<button class="btn btn-sm btn-outline-secondary" data-status="pending" data-id="' + req.id + '">Chờ xử lý</button>' +
          '<button class="btn btn-sm btn-outline-secondary" data-status="processing" data-id="' + req.id + '">Đang xử lý</button>' +
          '<button class="btn btn-sm btn-outline-secondary" data-status="done" data-id="' + req.id + '">Hoàn thành</button>' +
          '<button class="btn btn-sm btn-outline-secondary" data-status="rejected" data-id="' + req.id + '">Từ chối</button>' +
        '</div>' +
      '</div>';
    grid.appendChild(card);
  }

  grid.querySelectorAll("button[data-status]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      updateRequestStatus(this.getAttribute("data-id"), this.getAttribute("data-status"))
        .then(function () {
          loadAdminData();
          showAdminToast("Cập nhật trạng thái thành công", "success");
        })
        .catch(function (err) {
          showAdminToast("Cập nhật thất bại: " + err.message, "danger");
        });
    });
  });
}

function renderFreelancers() {
  var grid = document.getElementById("adminFreelancersGrid");
  if (!grid) return;

  grid.innerHTML = "";
  for (var i = 0; i < adminState.freelancers.length; i++) {
    var fl = adminState.freelancers[i];
    var card = document.createElement("div");
    card.className = "col-md-6 col-lg-4";
    card.innerHTML = '' +
      '<div class="p-3 rounded-3 border h-100 bg-white">' +
        '<div class="d-flex align-items-center gap-3 mb-3">' +
          '<img src="' + (fl.avatar || "") + '" class="freelancer-avatar" alt="" onerror="handleImgError(this)">' +
          '<div>' +
            '<div class="fw-bold">' + escapeHtml(fl.name || "") + '</div>' +
            '<div class="small text-mid">' + escapeHtml(fl.title || "") + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="small text-mid mb-2">' + escapeHtml(fl.bio || "") + '</div>' +
        '<div class="freelancer-skills">' + (Array.isArray(fl.skills) ? fl.skills.map(function (s) {
          return '<span class="skill-tag">' + escapeHtml(s) + '</span>';
        }).join("") : "") + '</div>' +
      '</div>';
    grid.appendChild(card);
  }
}

function populateFreelancerSelect() {
  var sel = document.getElementById("svcFreelancer");
  if (!sel) return;
  sel.innerHTML = '<option value="">-- Chọn freelancer --</option>';
  for (var i = 0; i < adminState.freelancers.length; i++) {
    var fl = adminState.freelancers[i];
    var opt = document.createElement("option");
    opt.value = fl.id;
    opt.textContent = fl.name;
    sel.appendChild(opt);
  }
}

function resetServiceForm() {
  adminState.editingServiceId = null;
  var form = document.getElementById("serviceForm");
  if (form) form.reset();
  document.getElementById("editServiceId").value = "";
  document.getElementById("serviceFormTitle").textContent = "Thêm dịch vụ mới";
  var modal = new bootstrap.Modal(document.getElementById("serviceFormModal"));
  modal.show();
}

function openEditServiceModal(id) {
  var svc = adminState.services.find(function (item) { return String(item.id) === String(id); });
  if (!svc) return;
  adminState.editingServiceId = svc.id;
  document.getElementById("editServiceId").value = svc.id;
  document.getElementById("svcTitle").value = svc.title || "";
  document.getElementById("svcCategory").value = svc.category || "";
  document.getElementById("svcPrice").value = svc.price || "";
  document.getElementById("svcFreelancer").value = svc.freelancerId || "";
  document.getElementById("svcImage").value = svc.image || "";
  document.getElementById("svcDesc").value = svc.description || svc.desc || "";
  document.getElementById("serviceFormTitle").textContent = "Chỉnh sửa dịch vụ";
  var modal = new bootstrap.Modal(document.getElementById("serviceFormModal"));
  modal.show();
}

function openDeleteModal(id) {
  adminState.deleteServiceId = id;
  var msg = document.getElementById("deleteModalMsg");
  if (msg) msg.textContent = "Bạn có chắc muốn xóa dịch vụ này không?";
  var modal = new bootstrap.Modal(document.getElementById("deleteModal"));
  modal.show();
}

function handleSaveService() {
  var data = {
    title: document.getElementById("svcTitle").value.trim(),
    category: document.getElementById("svcCategory").value,
    price: Number(document.getElementById("svcPrice").value),
    freelancerId: document.getElementById("svcFreelancer").value,
    image: document.getElementById("svcImage").value.trim(),
    desc: document.getElementById("svcDesc").value.trim()
  };

  var result = validateServiceForm({
    title: data.title,
    category: data.category,
    price: data.price,
    freelancerId: data.freelancerId,
    image: data.image,
    desc: data.desc
  });

  clearAllErrors([
    { fieldId: "svcTitle", errorId: "svcTitleError" },
    { fieldId: "svcCategory", errorId: "svcCategoryError" },
    { fieldId: "svcPrice", errorId: "svcPriceError" },
    { fieldId: "svcFreelancer", errorId: "svcFreelancerError" },
    { fieldId: "svcImage", errorId: "svcImageError" },
    { fieldId: "svcDesc", errorId: "svcDescError" }
  ]);

  if (!result.valid) {
    if (result.errors.title) showFieldError("svcTitle", "svcTitleError", result.errors.title);
    if (result.errors.category) showFieldError("svcCategory", "svcCategoryError", result.errors.category);
    if (result.errors.price) showFieldError("svcPrice", "svcPriceError", result.errors.price);
    if (result.errors.freelancerId) showFieldError("svcFreelancer", "svcFreelancerError", result.errors.freelancerId);
    if (result.errors.image) showFieldError("svcImage", "svcImageError", result.errors.image);
    if (result.errors.desc) showFieldError("svcDesc", "svcDescError", result.errors.desc);
    return;
  }

  var freelancer = findFreelancerById(data.freelancerId);
  var payload = Object.assign({}, data, {
    freelancerName: freelancer ? freelancer.name : "",
    description: data.desc
  });

  delete payload.desc;

  if (adminState.editingServiceId) {
    payload.id = adminState.editingServiceId;
  }

  setSaveLoading(true);
  saveService(payload)
    .then(function () {
      bootstrap.Modal.getInstance(document.getElementById("serviceFormModal")).hide();
      document.getElementById("serviceForm").reset();
      adminState.editingServiceId = null;
      loadAdminData();
      showAdminToast("Lưu dịch vụ thành công", "success");
    })
    .catch(function (err) {
      showAdminToast("Lưu dịch vụ thất bại: " + err.message, "danger");
    })
    .finally(function () {
      setSaveLoading(false);
    });
}

function handleDeleteServiceConfirm() {
  if (!adminState.deleteServiceId) return;
  setDeleteLoading(true);
  deleteService(adminState.deleteServiceId)
    .then(function () {
      bootstrap.Modal.getInstance(document.getElementById("deleteModal")).hide();
      adminState.deleteServiceId = null;
      loadAdminData();
      showAdminToast("Xóa dịch vụ thành công", "success");
    })
    .catch(function (err) {
      showAdminToast("Xóa dịch vụ thất bại: " + err.message, "danger");
    })
    .finally(function () {
      setDeleteLoading(false);
    });
}

function applyServiceSearch() {
  var q = document.getElementById("adminSearchService").value.trim().toLowerCase();
  if (!q) {
    adminState.filteredServices = adminState.services.slice();
  } else {
    adminState.filteredServices = adminState.services.filter(function (svc) {
      var haystack = ((svc.title || "") + " " + (svc.category || "") + " " + (svc.description || svc.desc || "")).toLowerCase();
      return haystack.indexOf(q) !== -1;
    });
  }
  renderServices();
}

function switchAdminTab(tab) {
  adminState.activeTab = tab;
  var tabs = document.querySelectorAll(".admin-tab");
  for (var i = 0; i < tabs.length; i++) tabs[i].classList.add("d-none");
  var target = document.getElementById("tab-" + tab);
  if (target) target.classList.remove("d-none");

  document.querySelectorAll(".sidebar-link, .active-tab-btn").forEach(function (el) {
    if (el.getAttribute("data-tab") === tab) {
      el.classList.add("active");
    } else {
      el.classList.remove("active");
    }
  });
}

function setSaveLoading(loading) {
  var btn = document.getElementById("saveServiceBtn");
  if (!btn) return;
  var textEl = btn.querySelector(".btn-text");
  var loadingEl = btn.querySelector(".btn-loading");
  btn.disabled = loading;
  if (textEl) textEl.classList.toggle("d-none", loading);
  if (loadingEl) loadingEl.classList.toggle("d-none", !loading);
}

function setDeleteLoading(loading) {
  var btn = document.getElementById("confirmDeleteBtn");
  if (!btn) return;
  var textEl = btn.querySelector(".btn-text");
  var loadingEl = btn.querySelector(".btn-loading");
  btn.disabled = loading;
  if (textEl) textEl.classList.toggle("d-none", loading);
  if (loadingEl) loadingEl.classList.toggle("d-none", !loading);
}

function showAdminToast(msg, type) {
  showToast("adminToast", "adminToastBody", msg, type);
}

function findFreelancerById(id) {
  for (var i = 0; i < adminState.freelancers.length; i++) {
    if (String(adminState.freelancers[i].id) === String(id)) return adminState.freelancers[i];
  }
  return null;
}
