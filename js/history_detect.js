let historyIdToDelete = null;

// Load toàn bộ lịch sử
async function loadHistoryDetect() {
  try {
    const apiUrl = window.APP_CONFIG.API_URL;
    const token = localStorage.getItem("admin_token");

    console.log("[loadHistoryDetect] API_URL:", apiUrl);

    const res = await fetch(`${apiUrl}/upload/all-history`, {
      method: "GET",
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json",
        "ngrok-skip-browser-warning": "true",
        "Authorization": `Bearer ${token}`
      }
    });

    const text = await res.text();
    console.log("[loadHistoryDetect] raw response:", text);

    let data;
    try {
      data = JSON.parse(text);
      console.log("[loadHistoryDetect] parsed:", data);
    } catch (err) {
      console.error("[loadHistoryDetect] JSON parse lỗi:", err, text);
      return;
    }

    const tableBody = document.getElementById("historyTable");
    if (!Array.isArray(data) || data.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="7" class="text-center">Không có dữ liệu</td></tr>`;
      return;
    }

    tableBody.innerHTML = "";
    data.forEach(item => {
      const date = new Date(item.created_at);
      const formattedDate = date.toLocaleString("vi-VN", { 
        year: "numeric", month: "2-digit", day: "2-digit", 
        hour: "2-digit", minute: "2-digit", hour12: false 
      });

      let labels = "";
      try {
        const parsed = JSON.parse(item.result);
        labels = parsed.labels?.join(", ") || "";
      } catch (e) {
        labels = item.result;
      }

      // Nếu labels rỗng thì gán thông báo
      if (!labels || labels.trim() === "") {
        labels = `<span style="
                    background-color:#dc3545;
                    color:#fff;
                    padding:2px 6px;
                    border-radius:6px;
                    font-size:0.9em;
                    display:inline-block;
                  ">
                    Phát hiện không thành công
                  </span>`;
      }
      tableBody.innerHTML += `
        <tr>
          <td class="text-center">
            <span class="badge bg-secondary" title="${item.id}">
              ${item.id.slice(0, 6)}...
            </span>
          </td>
          <td>${item.userid || "Ẩn danh"}</td>
          <td>${item.detect_type}</td>
          <td>${labels}</td>
          <td>
            <img src="${item.imageUrl}" alt="ảnh phát hiện"
                style="max-width:100px; max-height:100px; cursor:pointer;"
                onclick="showHistoryImage('${item.imageUrl}')">
          </td>
          <td>${formattedDate}</td>
          <td>
            <button class="btn btn-sm btn-outline-danger" 
                    onclick="deleteHistory('${item.id}')">
              <i class="bi bi-trash"></i>
            </button>
          </td>
        </tr>
      `;
    });

  } catch (err) {
    console.error("[loadHistoryDetect] Fetch error:", err);
  }
}

// Hiển thị ảnh lớn
function showHistoryImage(url) {
  document.getElementById("modalImage").src = url;
  new bootstrap.Modal(document.getElementById("imageModal")).show();
}

// Xác nhận xoá
function deleteHistory(id) {
  historyIdToDelete = id;
  new bootstrap.Modal(document.getElementById("deleteHistoryModal")).show();
}

// Thực hiện xoá
document.getElementById("confirmDeleteHistoryBtn")?.addEventListener("click", async () => {
  if (!historyIdToDelete) return;

  const apiUrl = window.APP_CONFIG.API_URL;
  const token = localStorage.getItem("admin_token");

  try {
    const res = await fetch(`${apiUrl}/upload/history/${historyIdToDelete}`, {
      method: "DELETE",
      headers: { 
        "Authorization": `Bearer ${token}`,
        "ngrok-skip-browser-warning": "true"
      }
    });

    if (!res.ok) throw new Error(await res.text());

    bootstrap.Modal.getInstance(document.getElementById("deleteHistoryModal")).hide();
    historyIdToDelete = null;
    loadHistoryDetect(); // gọi lại để refresh bảng
  } catch (err) {
    console.error("[confirmDeleteHistoryBtn] Xóa thất bại:", err);
    alert("Xóa thất bại: " + err.message);
  }
});

// Gọi tự động khi trang load
window.addEventListener("DOMContentLoaded", () => {
  loadHistoryDetect();
});
