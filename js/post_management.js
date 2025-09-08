let currentPage = 1;
let totalPages = 1;
let postIdToDelete = null;

// Load posts với phân trang
async function loadPosts(page = 1, limit = 10) {
  try {
    const apiUrl = window.APP_CONFIG.API_URL;
    const token = localStorage.getItem("admin_token");

    const res = await fetch(`${apiUrl}/posts?page=${page}&limit=${limit}`, {
      method: "GET",
      mode: "cors",
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json",
        "ngrok-skip-browser-warning": "true",
        "Authorization": `Bearer ${token}`
      }
    });

    const text = await res.text();
    let json;
    try {
      json = JSON.parse(text);
    } catch (err) {
      console.error("[loadPosts] Không parse được JSON:", err, text);
      return;
    }

    const data = json.data || [];
    totalPages = json.totalPages || 1;
    currentPage = page;

    const tableBody = document.getElementById("postTable");
    if (!tableBody) return;

    tableBody.innerHTML = "";
    if (data.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="6" class="text-center">Không có dữ liệu</td></tr>`;
    } else {
      data.forEach(post => {
        const date = new Date(post.created_at);
        const formattedDate = date.toLocaleString("vi-VN", { 
          year: "numeric", month: "2-digit", day: "2-digit", 
          hour: "2-digit", minute: "2-digit", hour12: false 
        });

        tableBody.innerHTML += `
          <tr>
            <td class="text-center">
              <span class="badge bg-secondary" title="${post.id}">
                ${post.id.slice(0, 6)}...
              </span>
            </td>
            <td>${post.userName || "Ẩn danh"}</td>
            <td>${post.content || ""}</td>
            <td>
              <img src="${post.imageurl}" alt="Post image"
                  style="max-width:100px; max-height:100px; cursor:pointer;"
                  onclick="showImage('${post.imageurl}')">
            </td>
            <td>${formattedDate}</td>
            <td>
              <button class="btn btn-sm btn-outline-danger w-100" 
                      onclick="deletePost('${post.id}')">
                <i class="bi bi-trash"></i>
              </button>
            </td>
          </tr>
        `;
      });
    }

    renderPagination();
  } catch (err) {
    console.error("[loadPosts] Fetch error:", err);
  }
}

// Mở modal xác nhận xoá
function deletePost(postId) { 
  console.log("[deletePost] Selected postId:", postId); 
  postIdToDelete = postId; 
  const modalEl = document.getElementById("deletePostModal");
  const modal = new bootstrap.Modal(modalEl); 
  modal.show();
}

// Xác nhận xoá post
document.getElementById("confirmDeletePostBtn")?.addEventListener("click", async () => { 
  if (!postIdToDelete) { 
    console.warn("[confirmDeletePostBtn] postIdToDelete is null"); 
    return; 
  }

  const apiUrl = window.APP_CONFIG.API_URL; 
  const token = localStorage.getItem("admin_token"); 
  console.log("[confirmDeletePostBtn] Deleting postId:", postIdToDelete); 

  try { 
    const res = await fetch(`${apiUrl}/posts/admin/${postIdToDelete}`, {
      method: "DELETE",
      headers: { 
        "Authorization": `Bearer ${token}`,
        "ngrok-skip-browser-warning": "true"
      }
    });

    const text = await res.text();
    console.log("[confirmDeletePostBtn] Delete response:", res.status, text);

    if (!res.ok) throw new Error("Xóa thất bại: " + text);

    bootstrap.Modal.getInstance(document.getElementById("deletePostModal")).hide();
    postIdToDelete = null;
    loadPosts(currentPage); // load lại trang hiện tại
  } catch (err) { 
    console.error("[confirmDeletePostBtn] Xóa thất bại:", err); 
    alert("Xóa thất bại: " + err.message); 
  } 
});

// Render phân trang
function renderPagination() {
  const pagination = document.getElementById("pagination");
  if (!pagination) return;

  pagination.innerHTML = "";

  // Nút Previous
  pagination.innerHTML += `
    <li class="page-item ${currentPage === 1 ? "disabled" : ""}">
      <a class="page-link" href="#" onclick="loadPosts(${currentPage - 1})">«</a>
    </li>
  `;

  // Các nút số trang
  for (let i = 1; i <= totalPages; i++) {
    pagination.innerHTML += `
      <li class="page-item ${i === currentPage ? "active" : ""}">
        <a class="page-link" href="#" onclick="loadPosts(${i})">${i}</a>
      </li>
    `;
  }

  // Nút Next
  pagination.innerHTML += `
    <li class="page-item ${currentPage === totalPages ? "disabled" : ""}">
      <a class="page-link" href="#" onclick="loadPosts(${currentPage + 1})">»</a>
    </li>
  `;
}
