
let appMap = null;
let aispLayer = null;
let labelsLayer = null;
let rispLayer = null;
let rispLabelsLayer = null;

let aispGeojsonData = null;
let currentRispFilter = "Todas";
let currentAispFilter = "Todas";

function initMap() {
  appMap = L.map("map", {
    zoomControl: true,
    minZoom: 5,
    maxZoom: 18,
  }).setView([-18.5, -44.0], 6);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap contribuidores",
  }).addTo(appMap);

  labelsLayer = L.layerGroup();
  rispLabelsLayer = L.layerGroup();

  appMap.on("mousemove", updateCursorCoords);
  appMap.on("zoomend", updateZoomLevel);

  loadAisps();
  loadRisps();
  setupLayerToggles();

  const resetViewBtn = document.getElementById("reset-view-btn");
  if (resetViewBtn) {
    resetViewBtn.addEventListener("click", resetView);
  }

  window.appMap = appMap;
  window.aispLayer = aispLayer;
  window.labelsLayer = labelsLayer;
  window.rispLayer = rispLayer;
  window.rispLabelsLayer = rispLabelsLayer;
}

function loadAisps() {
  const overlay = document.getElementById("loading-overlay");

  fetch("data/Aisp.geojson")
    .then((r) => {
      if (!r.ok) {
        throw new Error("HTTP " + r.status);
      }
      return r.json();
    })
    .then((geojson) => {
      aispGeojsonData = geojson;

      aispLayer = L.geoJSON(geojson, {
        style: () => ({
          color: "#2563eb",
          weight: 1.5,
          opacity: 1,
          fillColor: "#3b82f6",
          fillOpacity: 0.35,
        }),
        onEachFeature: onEachAispFeature,
      }).addTo(appMap);

      const bounds = aispLayer.getBounds();
      if (bounds.isValid()) appMap.fitBounds(bounds);

      const countSpan = document.getElementById("aisp-count");
      if (countSpan) {
        countSpan.textContent = geojson.features.length;
      }

      updateZoomLevel();
      if (overlay) overlay.style.display = "none";

      setupFilters(geojson);
      window.aispLayer = aispLayer;

      const labelsToggle = document.getElementById("labels-toggle");
      if (labelsToggle && labelsToggle.checked) {
        appMap.addLayer(labelsLayer);
      }
    })
    .catch((err) => {
      console.error("Erro ao carregar Aisp.geojson:", err);
      const countSpan = document.getElementById("aisp-count");
      if (countSpan) countSpan.textContent = "Erro ao carregar";
      if (overlay) overlay.style.display = "none";
      alert(
        "Não foi possível carregar o arquivo data/Aisp.geojson. " +
          "Verifique se o arquivo existe, o nome está correto e se o mapa está sendo aberto via servidor (Live Server ou http://)."
      );
    });
}

function loadRisps() {
  fetch("data/Risp.geojson")
    .then((r) => {
      if (!r.ok) {
        throw new Error("HTTP " + r.status);
      }
      return r.json();
    })
    .then((geojson) => {
      rispLayer = L.geoJSON(geojson, {
        style: () => ({
          color: "#000000",
          weight: 3,
          opacity: 1,
          fillColor: "#000000",
          fillOpacity: 0,
        }),
        onEachFeature: onEachRispFeature,
      }).addTo(appMap);

      rispLayer.bringToFront();
      window.rispLayer = rispLayer;

      const rispLabelsToggle = document.getElementById("risp-labels-toggle");
      if (rispLabelsToggle && rispLabelsToggle.checked) {
        appMap.addLayer(rispLabelsLayer);
      }
    })
    .catch((err) => {
      console.error("Erro ao carregar Risp.geojson:", err);
      alert(
        "Não foi possível carregar o arquivo data/Risp.geojson. " +
          "Verifique se o arquivo existe, o nome está correto e se o mapa está sendo aberto via servidor (Live Server ou http://)."
      );
    });
}

function onEachAispFeature(feature, layer) {
  const props = feature.properties || {};
  const aisp = props.AISP || props.Aisp || "Aisp não identificada";
  const acisp = props.ACISP || props.Acisp || "-";
  const risp = props.RISP || props.Risp || "-";

  const html =
    '<div class="popup-content">' +
    "<h3>" +
    aisp +
    "</h3>" +
    "<p><strong>RISP:</strong> " +
    risp +
    "</p>" +
    "</div>";

  layer.bindPopup(html);

  const center = layer.getBounds().getCenter();
  const labelIcon = L.divIcon({
    className: "aisp-label",
    html: "<span>" + aisp + "</span>",
  });
  const labelMarker = L.marker(center, {
    icon: labelIcon,
    interactive: false,
  });
  labelsLayer.addLayer(labelMarker);
}

function onEachRispFeature(feature, layer) {
  const props = feature.properties || {};
  const rispName =
    props.RISP ||
    props.Risp ||
    props.NOME_RISP ||
    props.Nome_RISP ||
    props.Nome ||
    "RISP não identificada";

  const html =
    '<div class="popup-content"><h3>' + rispName + "</h3></div>";
  layer.bindPopup(html);

  const center = layer.getBounds().getCenter();
  const labelIcon = L.divIcon({
    className: "risp-label",
    html: "<span>" + rispName + "</span>",
  });
  const labelMarker = L.marker(center, {
    icon: labelIcon,
    interactive: false,
  });
  rispLabelsLayer.addLayer(labelMarker);
}

function setupFilters(geojson) {
  const rispSelect = document.getElementById("risp-filter");
  const aispSelect = document.getElementById("aisp-filter");
  if (!rispSelect || !aispSelect) return;

  const rispSet = new Set();
  const aispSet = new Set();

  geojson.features.forEach((f) => {
    const p = f.properties || {};
    const risp = p.RISP || p.Risp;
    const aisp = p.AISP || p.Aisp;
    if (risp) rispSet.add(risp);
    if (aisp) aispSet.add(aisp);
  });

  rispSelect.innerHTML = '<option value="Todas">Todas</option>';
  Array.from(rispSet)
    .sort()
    .forEach((v) => {
      const opt = document.createElement("option");
      opt.value = v;
      opt.textContent = v;
      rispSelect.appendChild(opt);
    });

  aispSelect.innerHTML = '<option value="Todas">Todas</option>';
  Array.from(aispSet)
    .sort()
    .forEach((v) => {
      const opt = document.createElement("option");
      opt.value = v;
      opt.textContent = v;
      aispSelect.appendChild(opt);
    });

  rispSelect.addEventListener("change", function () {
    currentRispFilter = this.value;
    applyFilters();
  });

  aispSelect.addEventListener("change", function () {
    currentAispFilter = this.value;
    applyFilters();
  });
}

function applyFilters() {
  if (!aispGeojsonData || !aispLayer) return;

  labelsLayer.clearLayers();
  aispLayer.clearLayers();

  const filtered = aispGeojsonData.features.filter((f) => {
    const p = f.properties || {};
    const risp = (p.RISP || p.Risp || "").toString();
    const aisp = (p.AISP || p.Aisp || "").toString();

    if (currentRispFilter && currentRispFilter !== "Todas" && risp !== currentRispFilter)
      return false;
    if (currentAispFilter && currentAispFilter !== "Todas" && aisp !== currentAispFilter)
      return false;

    return true;
  });

  filtered.forEach((f) => {
    aispLayer.addData(f);
  });

  if (filtered.length > 0) {
    const b = aispLayer.getBounds();
    if (b.isValid()) appMap.fitBounds(b);
  }

  if (rispLayer) {
    rispLayer.bringToFront();
  }
}

function updateCursorCoords(e) {
  const span = document.getElementById("cursor-coords");
  if (!span) return;
  const lat = e.latlng.lat.toFixed(5);
  const lng = e.latlng.lng.toFixed(5);
  span.textContent = lat + ", " + lng;
}

function updateZoomLevel() {
  const span = document.getElementById("zoom-level");
  if (!span || !appMap) return;
  span.textContent = appMap.getZoom();
}

function setupLayerToggles() {
  const aispToggle = document.getElementById("aisp-layer-toggle");
  const labelsToggle = document.getElementById("labels-toggle");
  const rispToggle = document.getElementById("risp-layer-toggle");
  const rispLabelsToggle = document.getElementById("risp-labels-toggle");

  if (aispToggle) {
    aispToggle.addEventListener("change", function () {
      if (!appMap || !aispLayer) return;
      if (this.checked) appMap.addLayer(aispLayer);
      else appMap.removeLayer(aispLayer);
    });
  }

  if (labelsToggle) {
    labelsToggle.addEventListener("change", function () {
      if (!appMap || !labelsLayer) return;
      if (this.checked) appMap.addLayer(labelsLayer);
      else appMap.removeLayer(labelsLayer);
    });
  }

  if (rispToggle) {
    rispToggle.addEventListener("change", function () {
      if (!appMap || !rispLayer) return;
      if (this.checked) {
        appMap.addLayer(rispLayer);
        rispLayer.bringToFront();
      } else {
        appMap.removeLayer(rispLayer);
      }
    });
  }

  if (rispLabelsToggle) {
    rispLabelsToggle.addEventListener("change", function () {
      if (!appMap || !rispLabelsLayer) return;
      if (this.checked) appMap.addLayer(rispLabelsLayer);
      else appMap.removeLayer(rispLabelsLayer);
    });
  }
}

function resetView() {
  if (aispLayer && appMap) {
    const b = aispLayer.getBounds();
    if (b.isValid()) {
      appMap.fitBounds(b);
      return;
    }
  }
  if (appMap) appMap.setView([-18.5, -44.0], 6);
}

window.initMap = initMap;
