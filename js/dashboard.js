async function loadDashboard() {
  try {
    const apiUrl = window.APP_CONFIG.API_URL;
    const token = localStorage.getItem("admin_token");

    const res = await fetch(`${apiUrl}/analysis/total`, {
      method: "GET",
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
        "ngrok-skip-browser-warning": "true"
      }
    });

    const text = await res.text();
    let data;
    try { 
      data = JSON.parse(text); 
    } catch (err) { 
      console.error("[loadDashboard] Parse JSON error:", err); 
      return; 
    }

    console.log("[loadDashboard] Data:", data);

    // Gán số liệu tổng quan
    document.getElementById("totalUsers").innerText = data.totalUsers || 0;
    document.getElementById("totalPosts").innerText = data.totalPosts || 0;
    document.getElementById("totalComments").innerText = data.totalComments || 0;
    document.getElementById("timesHistoryDetected").innerText = data.timesHistoryDetected || 0;
    document.getElementById("totalDiseases").innerText = data.totalDiseases || 0;
    document.getElementById("totalPlants").innerText = data.totalPlants || 0;
    document.getElementById("totalDiseasesDetected").innerText = data.totalDiseasesDetected || 0;
    document.getElementById("totalSeedsDetected").innerText = data.totalSeedsDetected || 0;

    // Nếu API không trả về accessStats thì dùng dữ liệu giả (demo)
    const accessStats = data.accessStats || [
      { day: "01/09", count: 5 },
      { day: "02/09", count: 7 },
      { day: "03/09", count: 2 },
      { day: "04/09", count: 9 },
      { day: "05/09", count: 4 }
    ];

    // Vẽ biểu đồ Chart.js
    const ctx = document.getElementById("userAccessChart").getContext("2d");
    // Nếu chart cũ tồn tại thì xóa đi
    if (window.userAccessChart && typeof window.userAccessChart.destroy === "function") {
      window.userAccessChart.destroy();
    }

    window.userAccessChart = new Chart(ctx, {
      type: "line",
      data: {
        labels: accessStats.map(item => item.day),
        datasets: [{
          label: "Lượt truy cập",
          data: accessStats.map(item => item.count),
          borderColor: "rgba(75, 192, 192, 1)",
          backgroundColor: "rgba(75, 192, 192, 0.2)",
          fill: true,
          tension: 0.3,
          pointRadius: 5,
          pointBackgroundColor: "rgba(75, 192, 192, 1)"
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: false }
        },
        scales: {
          y: { beginAtZero: true }
        }
      }
    });
  } catch (err) {
    console.error("[loadDashboard] Fetch error:", err);
  }
}
