// Hàm call API chung
async function apiRequest(url, method = "GET", body = null) {
  try {
    const res = await fetch(url, {
      method,
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json",
        "ngrok-skip-browser-warning": "true"
      },
      body: body ? JSON.stringify(body) : null
    });

    const text = await res.text();
    let data = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      console.error(`[apiRequest] JSON parse error from ${url}`, text);
    }
    console.log(data);
    return { ok: res.ok, status: res.status, data };
  } catch (err) {
    console.error(`[apiRequest] Fetch error:`, err);
    return { ok: false, status: 500, data: { message: "Lỗi kết nối" } };
  }
}
let currentImages = []; // mảng ảnh đang xem
let currentIndex = 0;   // index ảnh hiện tại
// Render table diseases
function renderDiseaseTable(data) {
  const tableBody = document.getElementById("diseaseTable");
  if (!tableBody) return;

  tableBody.innerHTML = "";

  if (!data || data.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="9" class="text-center text-muted">Không có dữ liệu</td></tr>`;
    return;
  }

  data.forEach(disease => {
    tableBody.innerHTML += `
      <tr>
        <td class="text-center">
          <span class="badge bg-secondary" title="${disease.id}">${disease.id.slice(0, 6)}...</span>
        </td>
        <td><strong>${disease.name}</strong></td>
        <td>
          ${Array.isArray(disease.images) && disease.images.length > 0 ? `
            <img src="${disease.images[0]}" alt="${disease.name}" 
                style="max-width:120px; max-height:120px; object-fit:cover; margin:2px; cursor:pointer;"
                onclick='openImageModal(${JSON.stringify(disease.images)}, 0)' />
          ` : ""}
        </td>
        <td><div style="white-space: pre-line;">${disease.description || ""}</div></td>
        <td><div style="white-space: pre-line;">${disease.symptoms || ""}</div></td>
        <td><div style="white-space: pre-line;">${disease.causes || ""}</div></td>
        <td><div style="white-space: pre-line;">${disease.prevention || ""}</div></td>
        <td><div style="white-space: pre-line;">${disease.treatment || ""}</div></td>
        <td class="text-center">
          <button class="btn btn-sm btn-outline-primary me-1" 
                  title="Sửa" onclick="editDisease('${disease.id}')">
            <i class="bi bi-pencil-square"></i>
          </button>
          <button class="btn btn-sm btn-outline-danger" 
                  title="Xóa" onclick="deleteDisease('${disease.id}')">
            <i class="bi bi-trash"></i>
          </button>
        </td>
      </tr>
    `;
  });
}

let diseasesCache = []; // lưu danh sách bệnh sau khi load

// Load danh sách bệnh
async function loadDiseases(page = 1, limit = 10) {
  const apiUrl = window.APP_CONFIG.API_URL;
  const { ok, data } = await apiRequest(`${apiUrl}/plant/diseases?page=${page}&limit=${limit}`);
  if (ok) {
    diseasesCache = data;        // gán vào cache
    renderDiseaseTable(data);
  } else {
    diseasesCache = [];
    renderDiseaseTable([]);
  }
}
// Reset form
function resetDiseaseForm() {
  document.getElementById("diseaseForm").reset();
  document.getElementById("diseaseId").value = "";
  document.getElementById("diseaseModalTitle").textContent = "Thêm bệnh";
}

// Lấy dữ liệu từ form
function getDiseaseFormData() {
  return {
    name: document.getElementById("diseaseName").value.trim(),
    description: document.getElementById("diseaseDescription").value.trim(),
    symptoms: document.getElementById("diseaseSymptoms").value.trim(),
    causes: document.getElementById("diseaseCauses").value.trim(),
    prevention: document.getElementById("diseasePrevention").value.trim(),
    treatment: document.getElementById("diseaseTreatment").value.trim(),
    recommended_medicines: document.getElementById("diseaseMedicines").value.trim()
      ? [document.getElementById("diseaseMedicines").value.trim()]
      : [],
    images: document.getElementById("diseaseImages").value.trim()
      ? [document.getElementById("diseaseImages").value.trim()]
      : []
  };
}
// === Modal xem ảnh ===
function openImageModal(images, index) {
  currentImages = images;
  currentIndex = index;
  updateModalImage();

  const modal = new bootstrap.Modal(document.getElementById("imageModal"));
  modal.show();
}

function updateModalImage() {
  const imgEl = document.getElementById("modalImage");
  const captionEl = document.getElementById("modalCaption");

  if (currentImages.length > 0) {
    imgEl.src = currentImages[currentIndex];
    captionEl.textContent = `Ảnh ${currentIndex + 1} / ${currentImages.length}`;
  } else {
    imgEl.src = "";
    captionEl.textContent = "";
  }
}

function prevImage() {
  if (currentImages.length === 0) return;
  currentIndex = (currentIndex - 1 + currentImages.length) % currentImages.length;
  updateModalImage();
}

function nextImage() {
  if (currentImages.length === 0) return;
  currentIndex = (currentIndex + 1) % currentImages.length;
  updateModalImage();
}
// Mở modal thêm mới
function openCreateDisease() {
  resetDiseaseForm();
  const modal = new bootstrap.Modal(document.getElementById("diseaseModal"));
  modal.show();
}

// Mở modal sửa bệnh
function editDisease(id) {
  const disease = diseasesCache.find(d => d.id === id);
  if (!disease) {
    showModal("error", "❌ Không tìm thấy dữ liệu bệnh trong cache.");
    return;
  }

  document.getElementById("diseaseId").value = disease.id;
  document.getElementById("diseaseName").value = disease.name || "";
  document.getElementById("diseaseDescription").value = disease.description || "";
  document.getElementById("diseaseSymptoms").value = disease.symptoms || "";
  document.getElementById("diseaseCauses").value = disease.causes || "";
  document.getElementById("diseasePrevention").value = disease.prevention || "";
  document.getElementById("diseaseTreatment").value = disease.treatment || "";
  document.getElementById("diseaseMedicines").value = disease.recommended_medicines || "";
  document.getElementById("diseaseImages").value = disease.images || "";

  document.getElementById("diseaseModalTitle").textContent = "Sửa bệnh";

  const modal = new bootstrap.Modal(document.getElementById("diseaseModal"));
  modal.show();
}

// Lưu bệnh (thêm hoặc sửa)
document.getElementById("saveDiseaseBtn").addEventListener("click", async () => {
  const diseaseData = getDiseaseFormData();
  const id = document.getElementById("diseaseId").value;

  if (!diseaseData.name || !diseaseData.description) {
    showModal("error", "⚠️ Vui lòng nhập đầy đủ tên bệnh và mô tả.");
    return;
  }

  id ? await updateDisease(id, diseaseData) : await createDisease(diseaseData);

  try {
    const modalEl = document.getElementById("diseaseModal");
    const modal = bootstrap.Modal.getInstance(modalEl);
    modal.hide();
    resetDiseaseForm();
  } catch {}
});

// Thêm bệnh
async function createDisease(diseaseData) {
  const apiUrl = window.APP_CONFIG.API_URL;
  const token = localStorage.getItem("admin_token"); // nếu bạn có token giống mẫu

  try {
    const res = await fetch(`${apiUrl}/plant/diseases`, {
      method: "POST",
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`, // nếu API yêu cầu
        "ngrok-skip-browser-warning": "true"
      },
      body: JSON.stringify(diseaseData)
    });

    const text = await res.text();
    let data = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      console.error("[createDisease] JSON parse error", text);
    }

    if (res.ok) {
      showModal("success", "✅ Thêm bệnh thành công!");
      loadDiseases();
    } else {
      showModal("error", "❌ Thêm bệnh thất bại: " + (data.message || "Không rõ nguyên nhân"));
    }
  } catch (err) {
    console.error("[createDisease] Fetch error:", err);
    showModal("error", "❌ Lỗi kết nối máy chủ.");
  }
}

// Cập nhật bệnh
async function updateDisease(id, diseaseData) {
  const apiUrl = window.APP_CONFIG.API_URL;
  const token = localStorage.getItem("admin_token"); // nếu có token

  try {
    const res = await fetch(`${apiUrl}/plant/diseases/${id}`, {
      method: "PATCH",
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
        "ngrok-skip-browser-warning": "true"
      },
      body: JSON.stringify(diseaseData)
    });

    const text = await res.text();
    let data = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      console.error("[updateDisease] JSON parse error", text);
    }

    if (res.ok) {
      showModal("success", "✅ Cập nhật bệnh thành công!");
      loadDiseases();
    } else {
      showModal("error", "❌ Cập nhật thất bại: " + (data.message || "Không rõ nguyên nhân"));
    }
  } catch (err) {
    console.error("[updateDisease] Fetch error:", err);
    showModal("error", "❌ Lỗi kết nối máy chủ.");
  }
}


// Xóa bệnh
async function deleteDisease(id) {
  if (!confirm("Bạn có chắc muốn xóa bệnh này?")) return;
  const apiUrl = window.APP_CONFIG.API_URL;
  const token = localStorage.getItem("admin_token"); // nếu có token

  try {
    const res = await fetch(`${apiUrl}/plant/diseases/${id}`, {
      method: "DELETE",
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
        "ngrok-skip-browser-warning": "true"
      }
    });

    const text = await res.text();
    let data = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      console.error("[deleteDisease] JSON parse error", text);
    }

    if (res.ok) {
      showModal("success", "🗑️ Xóa bệnh thành công!");
      loadDiseases();
    } else {
      showModal("error", "❌ Xóa thất bại: " + (data.message || "Không rõ nguyên nhân"));
    }
  } catch (err) {
    console.error("[deleteDisease] Fetch error:", err);
    showModal("error", "❌ Lỗi kết nối máy chủ.");
  }
}


// Modal thông báo
function showModal(type, message) {
  const modalEl = document.getElementById("notifyModal");
  const modalBody = modalEl.querySelector(".modal-body");
  const modalTitle = modalEl.querySelector(".modal-title");

  modalTitle.innerHTML = type === "success" 
    ? `<span class="text-success">Thành công</span>` 
    : `<span class="text-danger">Lỗi</span>`;
  modalBody.textContent = message;

  const modal = new bootstrap.Modal(modalEl);
  modal.show();
}
