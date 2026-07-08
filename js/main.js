/**
 * main.js — Logic trang khách hàng (index.html)
 * FreelanceBoard v2
 */

var allServices    = [];
var allFreelancers = [];
var currentServiceSelected = null;

/* ── INIT ─────────────────────────────────────────────────── */
document.addEventListener("DOMContentLoaded", function() {
  loadServices();
  loadFreelancers();
  setupFilters();
  setupRequestForm();
  setupNavbarScroll();
  updateCategoryCountsUI();
});

/* ── NAVBAR SCROLL (jQuery) ───────────────────────────────── */
function setupNavbarScroll() {
  $(window).on("scroll", function() {
    $("#mainNav").toggleClass("scrolled", $(this).scrollTop() > 50);
  });
}

/* ══════════════════════════════════════════════════════════
   LOAD & RENDER SERVICES
══════════════════════════════════════════════════════════ */
function loadServices() {
  var loadEl  = document.getElementById("servicesLoading");
  var gridEl  = document.getElementById("servicesGrid");
  var errorEl = document.getElementById("servicesError");

  loadEl.innerHTML = createSkeletonHTML(6);
  $(loadEl).show(); $(gridEl).hide(); $(errorEl).addClass("d-none");

  getAllServices()
    .then(function(data) {
      allServices = Array.isArray(data) ? data : [];
      var countEl = document.getElementById("statServices");
      if (countEl) countEl.textContent = allServices.length;

      $(loadEl).fadeOut(200, function() {
        renderServices(allServices);
        $(gridEl).fadeIn(300);
      });

      populateServiceSelect(allServices);
      updateCategoryCountsUI();
    })
    .catch(function(err) {
      $(loadEl).hide();
      var errMsg = document.getElementById("servicesErrorMsg");
      if (errMsg) errMsg.textContent = "Không thể tải dịch vụ: " + err.message;
      $(errorEl).removeClass("d-none");
    });
}

function renderServices(services) {
  var gridEl  = document.getElementById("servicesGrid");
  var emptyEl = document.getElementById("emptyState");
  var countEl = document.getElementById("serviceCount");

  if (countEl) countEl.textContent = services.length + " dịch vụ";

  if (services.length === 0) {
    gridEl.innerHTML = "";
    $(emptyEl).fadeIn(200);
    return;
  }
  $(emptyEl).hide();

  var html = "";
  for (var i = 0; i < services.length; i++) html += buildServiceCardHTML(services[i]);
  gridEl.innerHTML = html;

  gridEl.querySelectorAll(".service-card").forEach(function(card) {
    card.addEventListener("click", function() {
      openServiceModal(this.getAttribute("data-id"));
    });
  });
}

function buildServiceCardHTML(svc) {
  var price    = typeof svc.price === "number" ? svc.price : Number(svc.price);
  var catClass = getCategoryBadgeClass(svc.category);
  var imgHtml  = svc.image
    ? '<img src="' + svc.image + '" class="service-card-img" alt="' + escapeHtml(svc.title) + '" loading="lazy" onerror="handleImgError(this)">'
    : '<div class="service-card-img-placeholder"><i class="bi bi-image"></i></div>';

  return '<div class="col-sm-6 col-lg-4">' +
    '<div class="service-card h-100" data-id="' + svc.id + '">' +
      imgHtml +
      '<div class="service-card-body">' +
        '<span class="service-card-category ' + catClass + '">' + (svc.category || "Khác") + '</span>' +
        '<div class="service-card-title">' + escapeHtml(svc.title) + '</div>' +
        '<div class="service-card-desc">' + escapeHtml(svc.description || svc.desc || "") + '</div>' +
      '</div>' +
      '<div class="service-card-footer">' +
        '<span class="service-price">' + formatMoney(price) + '</span>' +
        '<span class="service-freelancer"><i class="bi bi-person-circle me-1"></i>' + escapeHtml(svc.freelancerName || "Freelancer") + '</span>' +
      '</div>' +
    '</div></div>';
}

/* ══════════════════════════════════════════════════════════
   LOAD & RENDER FREELANCERS
══════════════════════════════════════════════════════════ */
function loadFreelancers() {
  var loadEl = document.getElementById("freelancersLoading");
  var gridEl = document.getElementById("freelancersGrid");

  loadEl.innerHTML = '<div class="col-12 text-center py-5"><div class="spinner-ring"></div></div>';
  $(loadEl).show();

  getAllFreelancers()
    .then(function(data) {
      allFreelancers = Array.isArray(data) ? data : [];
      var statEl = document.getElementById("statFreelancers");
      if (statEl) statEl.textContent = allFreelancers.length;

      $(loadEl).fadeOut(200, function() {
        renderFreelancers(allFreelancers);
        $(gridEl).fadeIn(300);
      });
    })
    .catch(function(err) {
      $(loadEl).html('<div class="col-12"><div class="alert alert-warning small">Không thể tải freelancer.</div></div>');
    });
}

function renderFreelancers(freelancers) {
  var gridEl = document.getElementById("freelancersGrid");
  var html   = "";

  for (var i = 0; i < freelancers.length; i++) {
    var fl     = freelancers[i];
    var skills = Array.isArray(fl.skills) ? fl.skills : ((fl.skills || "").split(",").filter(Boolean));
    var tags   = skills.slice(0, 3).map(function(s) {
      return '<span class="skill-tag">' + escapeHtml(s.trim()) + '</span>';
    }).join("");
    var avatarUrl = fl.avatar || fl.image ||
      "https://ui-avatars.com/api/?name=" + encodeURIComponent(fl.name || "FL") +
      "&background=eff6ff&color=2563eb&size=128";

    html += '<div class="col-sm-6 col-lg-4">' +
      '<div class="freelancer-card" data-id="' + fl.id + '">' +
        '<img src="' + avatarUrl + '" class="freelancer-avatar" alt="' + escapeHtml(fl.name || "") + '" onerror="handleImgError(this)">' +
        '<div class="flex-grow-1" style="min-width:0;">' +
          '<div class="freelancer-name">' + escapeHtml(fl.name || "") + '</div>' +
          '<div class="text-mid small mb-1">' + escapeHtml(fl.title || fl.specialty || "") + '</div>' +
          renderStars(fl.rating || 5) +
          '<div class="freelancer-skills mt-1">' + tags + '</div>' +
        '</div>' +
      '</div></div>';
  }

  gridEl.innerHTML = html;

  /* jQuery .on() event */
  $("#freelancersGrid .freelancer-card").on("click", function() {
    openFreelancerModal($(this).data("id"));
  });
}

/* ══════════════════════════════════════════════════════════
   CATEGORY COUNTS
══════════════════════════════════════════════════════════ */
function updateCategoryCountsUI() {
  var cats = ["Thiết kế","Lập trình","Marketing","Viết lách","Video","Dữ liệu"];
  for (var i = 0; i < cats.length; i++) {
    var cat = cats[i];
    var el  = document.getElementById("cat-count-" + cat);
    if (!el) continue;
    var n = allServices.filter(function(s) { return s.category === cat; }).length;
    el.textContent = n + " dịch vụ";
  }
}

function filterByCategory(cat) {
  document.getElementById("filterCategory").value = cat;
  document.getElementById("filterSearch").value   = "";
  document.getElementById("filterPrice").value    = "";
  applyFilters();
  document.getElementById("services-section").scrollIntoView({ behavior: "smooth" });
}

function quickSearch(q) {
  document.getElementById("filterSearch").value = q;
  applyFilters();
  document.getElementById("services-section").scrollIntoView({ behavior: "smooth" });
}

/* ══════════════════════════════════════════════════════════
   MODALS
══════════════════════════════════════════════════════════ */
function openServiceModal(id) {
  var svc = allServices.find(function(s) { return String(s.id) === String(id); });
  if (!svc) return;
  currentServiceSelected = svc;
  var price = typeof svc.price === "number" ? svc.price : Number(svc.price);
  var catClass = getCategoryBadgeClass(svc.category);

  document.getElementById("serviceModalTitle").textContent = svc.title;
  document.getElementById("serviceModalBody").innerHTML =
    '<div class="row g-3">' +
      '<div class="col-md-5">' +
        '<img src="' + (svc.image || "") + '" class="img-fluid rounded-3 w-100" style="height:210px;object-fit:cover;" alt="' + escapeHtml(svc.title) + '" onerror="handleImgError(this)">' +
      '</div>' +
      '<div class="col-md-7">' +
        '<span class="service-card-category ' + catClass + '">' + (svc.category || "Khác") + '</span>' +
        '<h5 class="fw-bold mt-2 mb-1" style="font-size:1.1rem;">' + escapeHtml(svc.title) + '</h5>' +
        '<p class="text-mid small lh-lg">' + escapeHtml(svc.description || svc.desc || "") + '</p>' +
        '<div class="d-flex gap-4 mt-3">' +
          '<div><div class="text-mid small fw-semibold">Giá dịch vụ</div><div class="service-price fs-5">' + formatMoney(price) + '</div></div>' +
          '<div><div class="text-mid small fw-semibold">Freelancer</div><div class="fw-bold">' + escapeHtml(svc.freelancerName || "—") + '</div></div>' +
        '</div>' +
      '</div>' +
    '</div>';

  new bootstrap.Modal(document.getElementById("serviceModal")).show();
}

document.addEventListener("DOMContentLoaded", function() {
  var hireBtn = document.getElementById("serviceModalHireBtn");
  if (hireBtn) {
    hireBtn.addEventListener("click", function() {
      var m = bootstrap.Modal.getInstance(document.getElementById("serviceModal"));
      if (m) m.hide();
      setTimeout(function() {
        document.getElementById("request-section").scrollIntoView({ behavior: "smooth" });
        if (currentServiceSelected) {
          var sel = document.getElementById("reqService");
          if (sel) sel.value = currentServiceSelected.id;
        }
      }, 300);
    });
  }

  var retryBtn = document.getElementById("retryServices");
  if (retryBtn) retryBtn.addEventListener("click", loadServices);
});

function openFreelancerModal(id) {
  var fl = getFreelancerById(allFreelancers, id);
  if (!fl) return;

  var skills   = Array.isArray(fl.skills) ? fl.skills : ((fl.skills || "").split(",").filter(Boolean));
  var skillsHtml = skills.map(function(s) {
    return '<span class="skill-tag">' + escapeHtml(s.trim()) + '</span>';
  }).join("");
  var avatarUrl = fl.avatar || fl.image ||
    "https://ui-avatars.com/api/?name=" + encodeURIComponent(fl.name || "FL") + "&background=eff6ff&color=2563eb&size=200";

  document.getElementById("freelancerModalBody").innerHTML =
    '<img src="' + avatarUrl + '" class="fl-avatar" alt="' + escapeHtml(fl.name || "") + '" onerror="handleImgError(this)">' +
    '<div class="fl-name">' + escapeHtml(fl.name || "") + '</div>' +
    '<div class="text-mid mb-2">' + escapeHtml(fl.title || fl.specialty || "Freelancer chuyên nghiệp") + '</div>' +
    renderStars(fl.rating || 5) +
    '<p class="text-mid small mt-3 mb-2 text-start" style="line-height:1.7;">' + escapeHtml(fl.bio || fl.description || "Freelancer tài năng, nhiều kinh nghiệm thực chiến.") + '</p>' +
    '<div class="freelancer-skills justify-content-center mb-3">' + skillsHtml + '</div>' +
    '<div class="d-flex gap-2 justify-content-center">' +
      '<span class="badge bg-light text-dark border" style="font-size:.78rem;"><i class="bi bi-briefcase me-1"></i>' + (fl.projects || 0) + ' dự án</span>' +
      '<span class="badge border" style="background:var(--primary-light);color:var(--primary);font-size:.78rem;"><i class="bi bi-star-fill me-1" style="color:#f59e0b;"></i>' + (fl.rating || 5) + '.0</span>' +
    '</div>';

  /* jQuery: fadeIn modal */
  $("#freelancerModal").modal("show");
}

/* ══════════════════════════════════════════════════════════
   FILTERS
══════════════════════════════════════════════════════════ */
function setupFilters() {
  document.getElementById("filterCategory").addEventListener("change", applyFilters);
  document.getElementById("filterPrice").addEventListener("change", applyFilters);
  document.getElementById("filterSearch").addEventListener("input", applyFilters);
  document.getElementById("clearFilters").addEventListener("click", resetFilters);

  /* jQuery: Hero search button */
  $("#heroSearchBtn").on("click", function() {
    var q = $("#heroSearch").val().trim();
    $("#filterSearch").val(q);
    applyFilters();
    document.getElementById("services-section").scrollIntoView({ behavior: "smooth" });
  });
  $("#heroSearch").on("keydown", function(e) {
    if (e.key === "Enter") $("#heroSearchBtn").trigger("click");
  });
}

function applyFilters() {
  var category = document.getElementById("filterCategory").value;
  var maxPrice = document.getElementById("filterPrice").value;
  var search   = document.getElementById("filterSearch").value.trim().toLowerCase();

  var filtered = allServices.filter(function(svc) {
    if (category && svc.category !== category) return false;
    if (maxPrice) {
      var p = typeof svc.price === "number" ? svc.price : Number(svc.price);
      if (p > Number(maxPrice)) return false;
    }
    if (search) {
      var t = (svc.title || "").toLowerCase();
      var d = (svc.description || svc.desc || "").toLowerCase();
      if (t.indexOf(search) === -1 && d.indexOf(search) === -1) return false;
    }
    return true;
  });

  var gridEl = document.getElementById("servicesGrid");
  $(gridEl).fadeOut(120, function() {
    renderServices(filtered);
    $(gridEl).fadeIn(200);
  });
}

function resetFilters() {
  document.getElementById("filterCategory").value = "";
  document.getElementById("filterPrice").value    = "";
  document.getElementById("filterSearch").value   = "";
  applyFilters();
}

/* ══════════════════════════════════════════════════════════
   REQUEST FORM
══════════════════════════════════════════════════════════ */
function populateServiceSelect(services) {
  var sel = document.getElementById("reqService");
  if (!sel) return;
  while (sel.options.length > 1) sel.remove(1);
  for (var i = 0; i < services.length; i++) {
    var opt = document.createElement("option");
    opt.value = services[i].id;
    opt.textContent = services[i].title;
    sel.appendChild(opt);
  }
}

function setupRequestForm() {
  var form      = document.getElementById("requestForm");
  var submitBtn = document.getElementById("reqSubmitBtn");
  if (!form) return;

  form.addEventListener("submit", function(e) {
    e.preventDefault();

    var data = {
      name:      document.getElementById("reqName").value,
      email:     document.getElementById("reqEmail").value,
      serviceId: document.getElementById("reqService").value,
      desc:      document.getElementById("reqDesc").value
    };

    clearAllErrors([
      { fieldId:"reqName",    errorId:"reqNameError" },
      { fieldId:"reqEmail",   errorId:"reqEmailError" },
      { fieldId:"reqService", errorId:"reqServiceError" },
      { fieldId:"reqDesc",    errorId:"reqDescError" }
    ]);
    // Remove is-invalid from form-input-custom fields too
    ["reqName","reqEmail","reqService","reqDesc"].forEach(function(id) {
      var el = document.getElementById(id);
      if (el) el.classList.remove("is-invalid");
    });

    var result = validateRequestForm(data);
    if (!result.valid) {
      if (result.errors.name)      showFieldError("reqName",    "reqNameError",    result.errors.name);
      if (result.errors.email)     showFieldError("reqEmail",   "reqEmailError",   result.errors.email);
      if (result.errors.serviceId) showFieldError("reqService", "reqServiceError", result.errors.serviceId);
      if (result.errors.desc)      showFieldError("reqDesc",    "reqDescError",    result.errors.desc);
      // Also mark form-input-custom fields
      if (result.errors.name)      document.getElementById("reqName").classList.add("is-invalid");
      if (result.errors.email)     document.getElementById("reqEmail").classList.add("is-invalid");
      if (result.errors.serviceId) document.getElementById("reqService").classList.add("is-invalid");
      if (result.errors.desc)      document.getElementById("reqDesc").classList.add("is-invalid");
      return;
    }

    // Find service name
    var svcName = "";
    var svc = allServices.find(function(s) { return String(s.id) === String(data.serviceId); });
    if (svc) svcName = svc.title;

    // Loading
    var textEl    = submitBtn.querySelector(".btn-text");
    var loadingEl = submitBtn.querySelector(".btn-loading");
    textEl.classList.add("d-none");
    loadingEl.classList.remove("d-none");
    submitBtn.disabled = true;

    var phone  = document.getElementById("reqPhone")  ? document.getElementById("reqPhone").value  : "";
    var budget = document.getElementById("reqBudget") ? document.getElementById("reqBudget").value : "";

    var payload = {
      customerName:  data.name.trim(),
      customerEmail: data.email.trim(),
      customerPhone: phone,
      budget:        budget,
      serviceId:     data.serviceId,
      serviceName:   svcName,
      description:   data.desc.trim(),
      status:        "pending",
      createdAt:     new Date().toISOString()
    };

    createRequest(payload)
      .then(function() {
        form.reset();
        var successEl = document.getElementById("reqSuccess");
        if (successEl) {
          successEl.classList.remove("d-none");
          $(successEl).hide().fadeIn(400);
          setTimeout(function() {
            $(successEl).fadeOut(400, function() { successEl.classList.add("d-none"); });
          }, 5000);
        }
        showToast("mainToast","mainToastBody","Yêu cầu đã gửi thành công! Chúng tôi sẽ liên hệ sớm.","success");
      })
      .catch(function(err) {
        showToast("mainToast","mainToastBody","Gửi thất bại: " + err.message,"danger");
      })
      .finally(function() {
        textEl.classList.remove("d-none");
        loadingEl.classList.add("d-none");
        submitBtn.disabled = false;
      });
  });

  /* jQuery: clear validation on change */
  $("#requestForm .form-input-custom").on("input change", function() {
    $(this).removeClass("is-invalid");
  });
}