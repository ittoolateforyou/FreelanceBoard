/**
 * api.js — MockAPI layer cho trang public/admin
 * FreelanceBoard v2
 */

var FB_STORAGE_KEYS = {
  services: "fb_services",
  freelancers: "fb_freelancers",
  requests: "fb_requests"
};

var PROJECT_1_URL = "https://69faea4a88a7af0ecca7f713.mockapi.io/api/v1";
var PROJECT_2_URL = "https://6a0163c536fb6ad04de0dc40.mockapi.io/api/v1";

var DEFAULT_SERVICES = [
  {
    id: 1,
    title: "Thiết kế landing page",
    category: "Thiết kế",
    price: 2500000,
    freelancerId: 1,
    freelancerName: "Minh Trang",
    image: "https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=900&q=80",
    description: "Thiết kế landing page bán hàng đẹp mắt, tối ưu chuyển đổi và trải nghiệm người dùng."
  },
  {
    id: 2,
    title: "Xây dựng website bán hàng",
    category: "Lập trình",
    price: 7000000,
    freelancerId: 2,
    freelancerName: "Đức Anh",
    image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=80",
    description: "Website bán hàng hiện đại, responsive và tích hợp thanh toán online."
  },
  {
    id: 3,
    title: "Chạy chiến dịch Facebook Ads",
    category: "Marketing",
    price: 4000000,
    freelancerId: 3,
    freelancerName: "Hà My",
    image: "https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?auto=format&fit=crop&w=900&q=80",
    description: "Tối ưu chiến dịch quảng cáo và gia tăng hiệu quả chuyển đổi khách hàng."
  },
  {
    id: 4,
    title: "Viết bài chuẩn SEO",
    category: "Viết lách",
    price: 1800000,
    freelancerId: 4,
    freelancerName: "Linh Chi",
    image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=900&q=80",
    description: "Bài viết chuẩn SEO, ngắn gọn, cuốn hút và tăng thứ hạng tìm kiếm."
  },
  {
    id: 5,
    title: "Dựng video quảng cáo",
    category: "Video",
    price: 3500000,
    freelancerId: 5,
    freelancerName: "Quang Minh",
    image: "https://images.unsplash.com/photo-1517602302552-471fe67acf66?auto=format&fit=crop&w=900&q=80",
    description: "Video ngắn sáng tạo, phù hợp cho social media và bán hàng."
  },
  {
    id: 6,
    title: "Phân tích dữ liệu khách hàng",
    category: "Dữ liệu",
    price: 3000000,
    freelancerId: 6,
    freelancerName: "Phúc Hòa",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=80",
    description: "Phân tích dữ liệu, dashboard và báo cáo rõ ràng cho doanh nghiệp."
  }
];

var DEFAULT_FREELANCERS = [
  {
    id: 1,
    name: "Minh Trang",
    title: "UI/UX Designer",
    rating: 5,
    skills: ["Figma", "Web Design", "Branding"],
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80",
    bio: "Thiết kế giao diện hiện đại, tối ưu trải nghiệm người dùng và tăng tỷ lệ chuyển đổi.",
    projects: 48
  },
  {
    id: 2,
    name: "Đức Anh",
    title: "Full-stack Developer",
    rating: 5,
    skills: ["React", "Node.js", "MongoDB"],
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
    bio: "Xây dựng hệ thống web hoàn chỉnh, nhanh, bền và dễ mở rộng.",
    projects: 73
  },
  {
    id: 3,
    name: "Hà My",
    title: "Growth Marketer",
    rating: 4,
    skills: ["Ads", "Content", "SEO"],
    avatar: "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&w=200&q=80",
    bio: "Tăng trưởng doanh số bằng chiến lược marketing đúng đối tượng và đúng kênh.",
    projects: 36
  },
  {
    id: 4,
    name: "Linh Chi",
    title: "Content Writer",
    rating: 4,
    skills: ["SEO", "Copywriting", "Blog"],
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80",
    bio: "Viết nội dung hấp dẫn và chuẩn SEO cho thương hiệu và sản phẩm.",
    projects: 29
  },
  {
    id: 5,
    name: "Quang Minh",
    title: "Video Editor",
    rating: 5,
    skills: ["Premiere Pro", "After Effects", "Reels"],
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80",
    bio: "Biên tập video ngắn, chuyên nghiệp, phù hợp với social media và quảng cáo.",
    projects: 41
  },
  {
    id: 6,
    name: "Phúc Hòa",
    title: "Data Analyst",
    rating: 5,
    skills: ["Excel", "Power BI", "SQL"],
    avatar: "https://images.unsplash.com/photo-1507591064344-4c6ce005b128?auto=format&fit=crop&w=200&q=80",
    bio: "Phân tích dữ liệu và xây dựng dashboard giúp doanh nghiệp ra quyết định tốt hơn.",
    projects: 33
  }
];

var DEFAULT_REQUESTS = [];

function readStorage(key, fallback) {
  try {
    var raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (e) {
    return fallback;
  }
}

function writeStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function ensureSeedData(force) {
  if (force || !readStorage(FB_STORAGE_KEYS.services, null)) {
    writeStorage(FB_STORAGE_KEYS.services, DEFAULT_SERVICES);
  }
  if (force || !readStorage(FB_STORAGE_KEYS.freelancers, null)) {
    writeStorage(FB_STORAGE_KEYS.freelancers, DEFAULT_FREELANCERS);
  }
  if (force || !readStorage(FB_STORAGE_KEYS.requests, null)) {
    writeStorage(FB_STORAGE_KEYS.requests, DEFAULT_REQUESTS);
  }
}

function parseJsonResponse(res) {
  if (!res.ok) throw new Error("Lỗi HTTP: " + res.status);
  return res.json();
}

function syncListToStorage(key, data) {
  var list = Array.isArray(data) ? data : [];
  writeStorage(key, list);
  return list;
}

function shouldUseLocalFallback(data) {
  if (!Array.isArray(data) || data.length === 0) return true;
  return data.some(function(item) {
    var title = String(item && item.title ? item.title : "").trim().toLowerCase();
    var desc = String(item && item.description ? item.description : "").trim().toLowerCase();
    return /^title\s+\d+$/i.test(title) || /^description\s+\d+$/i.test(desc) || /^image\s+\d+$/i.test(String(item && item.image ? item.image : "").trim().toLowerCase());
  });
}

function getAllServices() {
  return fetch(PROJECT_1_URL + "/services")
    .then(parseJsonResponse)
    .then(function(data) {
      if (shouldUseLocalFallback(data)) {
        console.warn("MockAPI returned placeholder services, using local fallback.");
        ensureSeedData(true);
        return readStorage(FB_STORAGE_KEYS.services, DEFAULT_SERVICES);
      }
      return syncListToStorage(FB_STORAGE_KEYS.services, data);
    })
    .catch(function(err) {
      console.warn("MockAPI services unavailable, using local fallback:", err);
      ensureSeedData();
      return readStorage(FB_STORAGE_KEYS.services, DEFAULT_SERVICES);
    });
}

function getServiceById(id) {
  return getAllServices().then(function(services) {
    for (var i = 0; i < services.length; i++) {
      if (String(services[i].id) === String(id)) return services[i];
    }
    return null;
  });
}

function createService(data) {
  return fetch(PROJECT_1_URL + "/services", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  }).then(parseJsonResponse)
    .then(function(item) {
      var list = readStorage(FB_STORAGE_KEYS.services, []);
      list = Array.isArray(list) ? list : [];
      list.unshift(item);
      writeStorage(FB_STORAGE_KEYS.services, list);
      return item;
    })
    .catch(function(err) {
      console.warn("Create service fallback:", err);
      return getAllServices().then(function(services) {
        var newItem = Object.assign({}, data, {
          id: Date.now(),
          createdAt: new Date().toISOString()
        });
        services.unshift(newItem);
        writeStorage(FB_STORAGE_KEYS.services, services);
        return newItem;
      });
    });
}

function updateService(id, data) {
  return fetch(PROJECT_1_URL + "/services/" + id, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  }).then(parseJsonResponse)
    .then(function(item) {
      var list = readStorage(FB_STORAGE_KEYS.services, []);
      list = Array.isArray(list) ? list : [];
      for (var i = 0; i < list.length; i++) {
        if (String(list[i].id) === String(id)) {
          list[i] = Object.assign({}, list[i], item, { id: list[i].id });
          break;
        }
      }
      writeStorage(FB_STORAGE_KEYS.services, list);
      return item;
    })
    .catch(function(err) {
      console.warn("Update service fallback:", err);
      return getAllServices().then(function(services) {
        for (var i = 0; i < services.length; i++) {
          if (String(services[i].id) === String(id)) {
            services[i] = Object.assign({}, services[i], data, { id: services[i].id });
            writeStorage(FB_STORAGE_KEYS.services, services);
            return services[i];
          }
        }
        return null;
      });
    });
}

function saveService(data) {
  if (data && data.id) {
    return updateService(data.id, data);
  }
  return createService(data);
}

function deleteService(id) {
  return fetch(PROJECT_1_URL + "/services/" + id, { method: "DELETE" })
    .then(function() {
      var list = readStorage(FB_STORAGE_KEYS.services, []);
      list = Array.isArray(list) ? list : [];
      list = list.filter(function(item) { return String(item.id) !== String(id); });
      writeStorage(FB_STORAGE_KEYS.services, list);
      return list;
    })
    .catch(function(err) {
      console.warn("Delete service fallback:", err);
      return getAllServices().then(function(services) {
        var kept = services.filter(function(item) { return String(item.id) !== String(id); });
        writeStorage(FB_STORAGE_KEYS.services, kept);
        return kept;
      });
    });
}

function getAllFreelancers() {
  return fetch(PROJECT_1_URL + "/freelancers")
    .then(parseJsonResponse)
    .then(function(data) {
      if (shouldUseLocalFallback(data)) {
        console.warn("MockAPI returned placeholder freelancers, using local fallback.");
        ensureSeedData(true);
        return readStorage(FB_STORAGE_KEYS.freelancers, DEFAULT_FREELANCERS);
      }
      return syncListToStorage(FB_STORAGE_KEYS.freelancers, data);
    })
    .catch(function(err) {
      console.warn("MockAPI freelancers unavailable, using local fallback:", err);
      ensureSeedData();
      return readStorage(FB_STORAGE_KEYS.freelancers, DEFAULT_FREELANCERS);
    });
}

function getFreelancerById(freelancers, id) {
  if (Array.isArray(freelancers)) {
    for (var i = 0; i < freelancers.length; i++) {
      if (String(freelancers[i].id) === String(id)) return freelancers[i];
    }
    return null;
  }

  var list = readStorage(FB_STORAGE_KEYS.freelancers, DEFAULT_FREELANCERS);
  for (var j = 0; j < list.length; j++) {
    if (String(list[j].id) === String(freelancers)) return list[j];
  }
  return null;
}

function getAllRequests() {
  return fetch(PROJECT_2_URL + "/requests")
    .then(parseJsonResponse)
    .then(function(data) {
      return syncListToStorage(FB_STORAGE_KEYS.requests, data);
    })
    .catch(function(err) {
      console.warn("MockAPI requests unavailable, using local fallback:", err);
      ensureSeedData();
      return readStorage(FB_STORAGE_KEYS.requests, DEFAULT_REQUESTS);
    });
}

function createRequest(payload) {
  return fetch(PROJECT_2_URL + "/requests", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  }).then(parseJsonResponse)
    .then(function(item) {
      var list = readStorage(FB_STORAGE_KEYS.requests, []);
      list = Array.isArray(list) ? list : [];
      list.unshift(item);
      writeStorage(FB_STORAGE_KEYS.requests, list);
      return item;
    })
    .catch(function(err) {
      console.warn("Create request fallback:", err);
      return getAllRequests().then(function(requests) {
        var newItem = Object.assign({}, payload, {
          id: Date.now(),
          createdAt: new Date().toISOString()
        });
        requests.unshift(newItem);
        writeStorage(FB_STORAGE_KEYS.requests, requests);
        return newItem;
      });
    });
}

function updateRequest(id, data) {
  return fetch(PROJECT_2_URL + "/requests/" + id, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  }).then(parseJsonResponse)
    .then(function(item) {
      var list = readStorage(FB_STORAGE_KEYS.requests, []);
      list = Array.isArray(list) ? list : [];
      for (var i = 0; i < list.length; i++) {
        if (String(list[i].id) === String(id)) {
          list[i] = Object.assign({}, list[i], item, { id: list[i].id });
          break;
        }
      }
      writeStorage(FB_STORAGE_KEYS.requests, list);
      return item;
    })
    .catch(function(err) {
      console.warn("Update request fallback:", err);
      return getAllRequests().then(function(requests) {
        for (var i = 0; i < requests.length; i++) {
          if (String(requests[i].id) === String(id)) {
            requests[i] = Object.assign({}, requests[i], data, { id: requests[i].id });
            writeStorage(FB_STORAGE_KEYS.requests, requests);
            return requests[i];
          }
        }
        return null;
      });
    });
}

function updateRequestStatus(id, status) {
  return updateRequest(id, { status: status });
}

window.FB_BASE_URL = { services: PROJECT_1_URL, requests: PROJECT_2_URL };
window.getAllServices = getAllServices;
window.getServiceById = getServiceById;
window.createService = createService;
window.updateService = updateService;
window.saveService = saveService;
window.deleteService = deleteService;
window.getAllFreelancers = getAllFreelancers;
window.getFreelancerById = getFreelancerById;
window.getAllRequests = getAllRequests;
window.createRequest = createRequest;
window.updateRequest = updateRequest;
window.updateRequestStatus = updateRequestStatus;
