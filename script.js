async function showSection(sectionId, el) {
  console.log("👉 Chuyển sang section:", sectionId);

  // Ẩn hết section, hiện section đang chọn
  document.querySelectorAll("section").forEach(sec => sec.classList.remove("active"));
  document.getElementById(sectionId).classList.add("active");

  // Highlight sidebar
  document.querySelectorAll(".sidebar ul li").forEach(li => li.classList.remove("active"));
  el.classList.add("active");

  // Gọi API tùy theo section
  if (sectionId === "users") {
    await fetch("https://bfd20ab61529.ngrok-free.app/auth/all-users")
  .then(res => {
    console.log("Status:", res.status, res.headers.get("content-type"));
    return res.text();
  })
  .then(data => console.log("Raw response:", data))
  .catch(err => console.error("Fetch error:", err));
  } else if (sectionId === "plants") {
    await fetchData(
      "/api/plants", 
      "plantTable", 
      ["id", "name", "attribute"]
    );
  } else if (sectionId === "diseases") {
    await fetchData(
      "/api/diseases", 
      "diseaseTable", 
      ["id", "name", "level"]
    );
  }
}

// Hàm fetch API và render vào bảng
async function fetchData(apiUrl, tableId, fields) {
  console.log("🔄 Gọi API:", apiUrl);

  try {
    // 👉 Lấy token trong localStorage
    const token = localStorage.getItem("token");

    const response = await fetch(apiUrl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { "Authorization": `Bearer ${token}` } : {})
      }
    });

    console.log("📡 Status:", response.status, response.statusText);

    if (!response.ok) {
      throw new Error("❌ Lỗi khi gọi API: " + response.status);
    }

    const text = await response.text();
    console.log("📜 Raw response:", text);

    let data;
    try {
      data = JSON.parse(text);
      console.log("✅ Parsed JSON:", data);
    } catch (err) {
      console.error("⚠️ Không parse được JSON:", err);
      return;
    }

    const tableBody = document.getElementById(tableId);
    tableBody.innerHTML = ""; // clear bảng cũ

    data.forEach(item => {
      let row = "<tr>";
      fields.forEach(field => {
        row += `<td>${item[field] ?? ""}</td>`;
      });

      // Cột hành động
      row += `
        <td>
          <button class="btn btn-sm btn-primary">Sửa</button>
          <button class="btn btn-sm btn-danger">Xóa</button>
        </td>
      `;
      row += "</tr>";

      tableBody.innerHTML += row;
    });
  } catch (error) {
    console.error("🚨 Lỗi fetchData:", error);
    document.getElementById(tableId).innerHTML =
      `<tr><td colspan="${fields.length + 1}" class="text-center text-danger">Không tải được dữ liệu</td></tr>`;
  }
}

function addPlant() {
  console.log("➕ Thêm cây mới");
  alert("Thêm cây mới!");
}

function addDisease() {
  console.log("➕ Thêm bệnh mới");
  alert("Thêm bệnh mới!");
}

// Mặc định load users khi mở trang
document.addEventListener("DOMContentLoaded", () => {
  console.log("📂 DOM loaded, mặc định load users");
  showSection("users", document.querySelector(".sidebar ul li"));
});
