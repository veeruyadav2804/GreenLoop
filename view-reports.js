let reports = JSON.parse(localStorage.getItem("reports")) || [];
let map, markers;

window.onload = function () {
  initMap();
  renderReports();
};

// Initialize Leaflet Map
function initMap() {
  map = L.map("map").setView([20, 0], 2);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap contributors"
  }).addTo(map);

  markers = L.markerClusterGroup();
  map.addLayer(markers);
}

// Render reports list & markers
function renderReports() {
  const container = document.getElementById("reportList");
  container.innerHTML = "";
  markers.clearLayers();

  if (reports.length === 0) {
    container.innerHTML = `<p class="text-muted">No reports submitted yet.</p>`;
    return;
  }

  reports.forEach((report, index) => {
    // Card
    const card = document.createElement("div");
    card.className = "col-md-4";
    card.innerHTML = `
      <div class="card shadow-sm">
        <img src="${report.photo}" class="card-img-top" style="height:150px;object-fit:cover;">
        <div class="card-body">
          <h5 class="card-title">${report.wasteType}</h5>
          <p class="card-text">${report.description || "No description"}</p>
          <small class="text-muted">📍 ${report.location || "Unknown"}</small><br>
          <small>ID: ${report.reportId}</small>
          <button class="btn btn-sm btn-outline-danger mt-2" onclick="deleteReport(${index})">Delete</button>
        </div>
      </div>
    `;
    container.appendChild(card);

    // Map marker
    if (report.location && report.location.includes(",")) {
      const [lat, lng] = report.location.split(",").map(Number);
      const marker = L.marker([lat, lng]);
      marker.bindPopup(`
        <div style="max-width:200px">
          <img src="${report.photo}" style="width:100%;border-radius:6px;"><br>
          <strong>${report.wasteType}</strong><br>
          ${report.description || ""}
        </div>
      `);
      markers.addLayer(marker);
    }
  });
}

// Delete one report
function deleteReport(index) {
  reports.splice(index, 1);
  localStorage.setItem("reports", JSON.stringify(reports));
  renderReports();
}

// Delete all reports
function deleteAllReports() {
  if (confirm("Are you sure you want to delete all reports?")) {
    reports = [];
    localStorage.removeItem("reports");
    renderReports();
  }
}
