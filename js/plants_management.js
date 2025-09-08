const OVERVIEW_MAX_LENGTH = 70;
let editingPlantId = null; // null = thêm mới, khác null = sửa
// Load dữ liệu cây
async function loadPlants() {
  const apiUrl = window.APP_CONFIG.API_URL;
  await fetchData(`${apiUrl}/plant`, "plantTable", ["id", "name", "overview"]);
}

// Format field (cắt ngắn overview nếu quá dài)
function formatField(field, value) {
  if (!value) return "";
  if (field === "overview" && value.length > OVERVIEW_MAX_LENGTH) {
    return value.substring(0, OVERVIEW_MAX_LENGTH) + "...";
  }
  return value;
}

// Mở modal thêm cây
function addPlant() {
  editingPlantId = null;
  const modalEl = document.getElementById("plantModal");
  modalEl.querySelector(".modal-title").textContent = "Thêm Cây";
  modalEl.querySelector("#plantForm").reset();
  new bootstrap.Modal(modalEl).show();
}

// Mở modal sửa cây
function editPlant(item) {
  editingPlantId = item.id;
  const modalEl = document.getElementById("plantModal");
  modalEl.querySelector(".modal-title").textContent = "Sửa Cây";

  // Gán dữ liệu vào form
  document.getElementById("plantId").value = item.id || "";
  document.getElementById("plantName").value = item.name || "";
  document.getElementById("plantNameEn").value = item.name_en || "";
  document.getElementById("plantImages").value = (item.images || []).join("\n");

  document.getElementById("plantOverview").value = item.overview || "";
  document.getElementById("plantOverviewEn").value = item.overview_en || "";

  document.getElementById("charHeight").value = item.characteristics?.height || "";
  document.getElementById("charRoot").value = item.characteristics?.rootType || "";
  document.getElementById("charLeaf").value = item.characteristics?.leafColor || "";
  document.getElementById("charDuration").value = item.characteristics?.growthDuration || "";

  document.getElementById("charHeightEn").value = item.characteristics_en?.height || "";
  document.getElementById("charRootEn").value = item.characteristics_en?.rootType || "";
  document.getElementById("charLeafEn").value = item.characteristics_en?.leafColor || "";
  document.getElementById("charDurationEn").value = item.characteristics_en?.growthDuration || "";

  document.getElementById("cultSoil").value = item.cultivation?.soil || "";
  document.getElementById("cultClimate").value = item.cultivation?.climate || "";
  document.getElementById("cultWater").value = item.cultivation?.watering || "";
  document.getElementById("cultFert").value = item.cultivation?.fertilizer || "";

  document.getElementById("cultSoilEn").value = item.cultivation_en?.soil || "";
  document.getElementById("cultClimateEn").value = item.cultivation_en?.climate || "";
  document.getElementById("cultWaterEn").value = item.cultivation_en?.watering || "";
  document.getElementById("cultFertEn").value = item.cultivation_en?.fertilizer || "";

  document.getElementById("season").value = item.season || "";
  document.getElementById("seasonEn").value = item.season_en || "";

  document.getElementById("note").value = item.note || "";
  document.getElementById("noteEn").value = item.note_en || "";

  document.getElementById("seed").value = item.seed || "";
  document.getElementById("seedEn").value = item.seed_en || "";

  new bootstrap.Modal(modalEl).show();
}


// Lưu cây (thêm hoặc sửa)
async function savePlant() {
  const apiUrl = window.APP_CONFIG.API_URL;
  const token = localStorage.getItem("admin_token");

  const body = {
    id: document.getElementById("plantId").value.trim(),
    name: document.getElementById("plantName").value.trim(),
    name_en: document.getElementById("plantNameEn").value.trim(),
    images: document.getElementById("plantImages").value
              .split("\n").map(x => x.trim()).filter(x => x),
    overview: document.getElementById("plantOverview").value.trim(),
    overview_en: document.getElementById("plantOverviewEn").value.trim(),
    characteristics: {
      height: document.getElementById("charHeight").value,
      rootType: document.getElementById("charRoot").value,
      leafColor: document.getElementById("charLeaf").value,
      growthDuration: document.getElementById("charDuration").value
    },
    characteristics_en: {
      height: document.getElementById("charHeightEn").value,
      rootType: document.getElementById("charRootEn").value,
      leafColor: document.getElementById("charLeafEn").value,
      growthDuration: document.getElementById("charDurationEn").value
    },
    cultivation: {
      soil: document.getElementById("cultSoil").value,
      climate: document.getElementById("cultClimate").value,
      watering: document.getElementById("cultWater").value,
      fertilizer: document.getElementById("cultFert").value
    },
    cultivation_en: {
      soil: document.getElementById("cultSoilEn").value,
      climate: document.getElementById("cultClimateEn").value,
      watering: document.getElementById("cultWaterEn").value,
      fertilizer: document.getElementById("cultFertEn").value
    },
    season: document.getElementById("season").value,
    season_en: document.getElementById("seasonEn").value,
    note: document.getElementById("note").value,
    note_en: document.getElementById("noteEn").value,
    seed: document.getElementById("seed").value,
    seed_en: document.getElementById("seedEn").value
  };

  try {
    const res = await fetch(
      editingPlantId ? `${apiUrl}/plant/${editingPlantId}` : `${apiUrl}/plant`,
      {
        method: editingPlantId ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
          "ngrok-skip-browser-warning": "true",
        },
        body: JSON.stringify(body)
      }
    );

    if (!res.ok) throw new Error(await res.text());

    bootstrap.Modal.getInstance(document.getElementById("plantModal")).hide();
    loadPlants();
  } catch (err) {
    console.error(err);
    alert("Lưu thất bại: " + err.message);
  }
}

// Hiển thị modal chi tiết
function showDetailModal(item) {
  const modalEl = document.getElementById("detailModal");
  modalEl.querySelector(".modal-title").textContent = item.name;

  const content = `
    <p><strong>Tổng quan:</strong> ${item.overview || ""}</p>
    <p><strong>Chiều cao:</strong> ${item.characteristics?.height || ""}</p>
    <p><strong>Loại rễ:</strong> ${item.characteristics?.rootType || ""}</p>
    <p><strong>Màu lá:</strong> ${item.characteristics?.leafColor || ""}</p>
    <p><strong>Thời gian sinh trưởng:</strong> ${item.characteristics?.growthDuration || ""}</p>
    <p><strong>Đất trồng:</strong> ${item.cultivation?.soil || ""}</p>
    <p><strong>Khí hậu:</strong> ${item.cultivation?.climate || ""}</p>
    <p><strong>Tưới nước:</strong> ${item.cultivation?.watering || ""}</p>
    <p><strong>Phân bón:</strong> ${item.cultivation?.fertilizer || ""}</p>
    <p><strong>Vụ mùa:</strong> ${item.season || ""}</p>
    <p><strong>Lưu ý:</strong> ${item.note || ""}</p>
    ${item.images ? item.images.map(img => `<img src="${img}" class="img-fluid mb-2">`).join('') : ''}
  `;
  modalEl.querySelector(".modal-body").innerHTML = content;

  new bootstrap.Modal(modalEl).show();
}

// Show modal từ button
function showDetailModalFromButton(btn) {
  const item = JSON.parse(btn.getAttribute('data-item'));
  showDetailModal(item);
}

// Biến lưu tạm plantId cần xóa
let plantIdToDelete = null;

// Mở modal xác nhận xóa cây
function showDeletePlantModal(id) {
  plantIdToDelete = id;
  const modalEl = document.getElementById('deletePlantModal');
  new bootstrap.Modal(modalEl).show();
  console.log(id);
}

// Xử lý nút Xóa trong modal tĩnh
document.getElementById("confirmDeletePlantBtn").addEventListener("click", async () => {
  if (!plantIdToDelete) return;

  const apiUrl = window.APP_CONFIG.API_URL;
  const token = localStorage.getItem("admin_token");

  try {
    const res = await fetch(`${apiUrl}/plant/${plantIdToDelete}`, {
      method: "DELETE",
      headers: { "Authorization": `Bearer ${token}` }
    });
    if (!res.ok) throw new Error("Xóa thất bại");

    // Ẩn modal
    bootstrap.Modal.getInstance(document.getElementById('deletePlantModal')).hide();
    plantIdToDelete = null;

    // Tải lại bảng
    loadPlants();
  } catch (err) {
    console.error(err);
    alert("Xóa thất bại: " + err.message);
  }
});

// Fetch dữ liệu và render bảng
async function fetchData(apiEndpoint, tableId, fields) {
  try {
    const res = await fetch(apiEndpoint, {
      method: "GET",
      mode: "cors",
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json",
        "ngrok-skip-browser-warning": "true"
      }
    });

    const data = await res.json();
    const tableBody = document.getElementById(tableId);
    if (!tableBody) return;

    if (!data.length) {
      tableBody.innerHTML = `<tr><td colspan="${fields.length + 2}" class="text-center">Không có dữ liệu</td></tr>`;
      return;
    }

    tableBody.innerHTML = data.map(item => {
      const rowFields = fields.map(f => `<td>${formatField(f, item[f])}</td>`).join('');
      const safeItem = JSON.stringify(item).replace(/'/g, "&apos;").replace(/"/g, "&quot;");
      return `<tr>
                ${rowFields}
                <td>
                  <button class="btn btn-sm btn-outline-primary me-1" 
                          onclick='editPlant(${JSON.stringify(item)})'>
                    <i class="bi bi-pencil-square"></i>
                  </button>
                  <button class="btn btn-sm btn-outline-danger" 
                          onclick="showDeletePlantModal('${item.id}')">
                    <i class="bi bi-trash"></i>
                  </button>
                </td>
                <td>
                  <button class="btn btn-sm btn-light text-dark" 
                          data-item='${safeItem}' 
                          onclick="showDetailModalFromButton(this)">
                    Xem chi tiết
                  </button>
                </td>
              </tr>`;
    }).join('');

  } catch (err) {
    console.error("Fetch error:", err);
    const tableBody = document.getElementById(tableId);
    if (tableBody) {
      tableBody.innerHTML = `<tr><td colspan="${fields.length + 2}" class="text-center text-danger">Không tải được dữ liệu</td></tr>`;
    }
  }
}
