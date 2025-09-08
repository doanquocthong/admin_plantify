// Lấy API URL từ config.js
document.getElementById("loginForm").addEventListener("submit", async function (e) {
  e.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();
  const messageDiv = document.getElementById("message");
  const submitBtn = this.querySelector("button[type='submit']");

  // Disable nút và đổi text
  submitBtn.disabled = true;
  submitBtn.textContent = "Đang đăng nhập...";
  const apiUrl = window.APP_CONFIG.API_URL;

  try {
    const response = await fetch(`${apiUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "ngrok-skip-browser-warning": "true" },
      body: JSON.stringify({ email, password })
    });

    if (!response.ok) throw new Error("Đăng nhập thất bại, lỗi máy chủ");

    const data = await response.json();
    console.log("✅ Login success:", data);

    messageDiv.innerHTML = `<span class="text-success">Đăng nhập thành công!</span>`;

    // 👉 Lưu token & user vào localStorage
    // if (data.access_token && data.role == "ADMIN") {
    if (data.access_token) {
      localStorage.setItem("admin_token", data.access_token);
      localStorage.setItem("user", data.user);
      localStorage.setItem("imageUrl", data.imageUrl ?? "");

      setTimeout(() => {
        window.location.href = "/index.html"; // chuyển đến trang admin
      }, 1000);
    }

  } catch (err) {
    console.error(err);
    messageDiv.innerHTML = `<span class="text-danger">Sai email hoặc mật khẩu</span>`;
  } finally {
    // Luôn bật lại nút sau khi xử lý xong
    submitBtn.disabled = false;
    submitBtn.textContent = "Đăng nhập";
  }
});
