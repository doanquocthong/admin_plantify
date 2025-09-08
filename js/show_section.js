// show_section.js

// Hàm chuyển section
function showSection(sectionId, el) {
  // Ẩn tất cả section
  document.querySelectorAll("section").forEach(sec => sec.classList.remove("active"));
  document.getElementById(sectionId)?.classList.add("active");

  // Highlight sidebar
  document.querySelectorAll(".sidebar ul li").forEach(li => li.classList.remove("active"));
  el?.classList.add("active");

  // Gọi hàm load dữ liệu tương ứng
  switch (sectionId) {
    case "dashboard":
      if (typeof window.loadDashboard === "function") window.loadDashboard();
      break;
    case "post":
      if (typeof window.loadPosts === "function") window.loadPosts();
      break;
    case "users":
      if (typeof window.loadUsers === "function") window.loadUsers();
      break;
    case "plants":
      if (typeof window.loadPlants === "function") window.loadPlants();
      break;
    case "history_detect":
      if (typeof window.loadHistoryDetect === "function") window.loadHistoryDetect();
      break;
    case "diseases":
      if (typeof window.loadDiseases === "function") window.loadDiseases();
      break;
  }
}

// Thêm event listener cho sidebar, tránh dùng onclick trực tiếp trong HTML
document.addEventListener("DOMContentLoaded", () => {
  const sidebarItems = document.querySelectorAll('.sidebar ul li');

  sidebarItems.forEach(li => {
    li.addEventListener('click', () => {
      showSection(li.dataset.section, li);
    });
  });

  // Mặc định hiển thị "users"
  const defaultEl = document.querySelector('.sidebar ul li[data-section="dashboard"]');
  if (defaultEl) showSection("dashboard", defaultEl);
});
