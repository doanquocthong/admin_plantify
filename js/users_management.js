// Lấy dữ liệu users
async function loadUsers() {
  try {
    const apiUrl = window.APP_CONFIG.API_URL;
    const token = localStorage.getItem("admin_token"); // lấy token
    const res = await fetch(`${apiUrl}/auth/all-users`, {
      method: "GET",
      mode: "cors",
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json",
        "ngrok-skip-browser-warning": "true",
        "Authorization": `Bearer ${token}` // thêm token
      }
    });

    const text = await res.text();
    let data;
    try { data = JSON.parse(text); } 
    catch (err) { console.error("Không parse được JSON:", err); return; }

    const tableBody = document.getElementById("userTable");
    if (tableBody) {
      tableBody.innerHTML = "";
      if (data.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="5" class="text-center">Không có dữ liệu</td></tr>`;
      } else {
        data.forEach(user => {
          tableBody.innerHTML += `
            <tr>
              <td>${user.id}</td>
              <td>${user.username}</td>
              <td>${user.email}</td>
              
            </tr>
          `;
        });
      }
    }
  } catch (err) {
    console.error("Fetch error:", err);
  }
}

let userIdToDelete = null;

function deleteUser(userId) {
  userIdToDelete = userId;
  const modalEl = document.getElementById('deleteUserModal');
  const modal = new bootstrap.Modal(modalEl);
  modal.show();
}

document.getElementById("confirmDeleteUserBtn").addEventListener("click", async () => {
  if (!userIdToDelete) return;
  const apiUrl = window.APP_CONFIG.API_URL;
  const token = localStorage.getItem("admin_token");

  try {
    const res = await fetch(`${apiUrl}/auth/all-users/${userIdToDelete}`, {
      method: "DELETE",
      headers: { "Authorization": `Bearer ${token}` }
    });
    if (!res.ok) throw new Error("Xóa thất bại");

    bootstrap.Modal.getInstance(document.getElementById('deleteUserModal')).hide();
    userIdToDelete = null;
    loadUsers(); // tải lại bảng
  } catch (err) {
    console.error(err);
    alert("Xóa thất bại: " + err.message);
  }
});

