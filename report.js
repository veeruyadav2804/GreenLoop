let reports = JSON.parse(localStorage.getItem("reports")) || [];
let map, markers;

// Load reports when page loads
window.onload = function () {
  initMap();
  renderReports();
};

// Preview photo
document.getElementById("photo").addEventListener("change", function (e) {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = function (event) {
      const preview = document.getElementById("preview");
      preview.src = event.target.result;
      preview.classList.remove("d-none");
    };
    reader.readAsDataURL(file);
  }
});

// Submit form
document.getElementById("reportForm").addEventListener("submit", function (e) {
  e.preventDefault();

  const wasteType = document.getElementById("wasteType").value;
  const photoInput = document.getElementById("photo");
  const location = document.getElementById("location").value;
  const description = document.getElementById("description").value;
  const reportId = "REP-" + Date.now();

  if (!photoInput.files[0]) return alert("Please upload a photo!");

  const reader = new FileReader();
  reader.onload = function (event) {
    const photoData = event.target.result;

    const report = { reportId, wasteType, photo: photoData, location, description };
    reports.push(report);
    localStorage.setItem("reports", JSON.stringify(reports));

    showSuccess(reportId);
    renderReports();
  };
  reader.readAsDataURL(photoInput.files[0]);

  document.getElementById("reportForm").reset();
  document.getElementById("preview").classList.add("d-none");
});

// Success message
function showSuccess(id) {
  const msg = document.getElementById("successMsg");
  msg.style.display = "block";
  msg.querySelector(".alert").innerHTML = `✅ Thank you! Your report has been submitted. ID: <strong>${id}</strong>`;
}

// Initialize Leaflet Map
function initMap() {
  map = L.map("map").setView([20, 0], 2);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap contributors"
  }).addTo(map);

  markers = L.markerClusterGroup();
  map.addLayer(markers);
}

// Render reports + markers
function renderReports() {
  const container = document.getElementById("reportList");
  container.innerHTML = "";
  markers.clearLayers();

  reports.forEach((report, index) => {
    // Report card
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

    // Add marker if coordinates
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

// Delete individual report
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

// Get geolocation
function getLocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(function (pos) {
      const coords = `${pos.coords.latitude},${pos.coords.longitude}`;
      document.getElementById("location").value = coords;
    });
  } else {
    alert("Geolocation not supported.");
  }
}
