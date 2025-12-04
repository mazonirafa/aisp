
let searchMarker = null;

function initSearch() {
  if (!window.appMap) return;
  const map = window.appMap;
  const input = document.getElementById("search-input");
  const button = document.getElementById("search-btn");
  const resultsContainer = document.getElementById("search-results");
  if (!input || !button || !resultsContainer) return;

  function performSearch() {
    const query = input.value.trim();
    if (!query) return;
    resultsContainer.innerHTML = '<p class="search-message">Buscando...</p>';

    const mgQuery = query + ", Minas Gerais, Brasil";
    const viewbox = "-51,-14,-39,-23.5";

    const url =
      "https://nominatim.openstreetmap.org/search" +
      "?format=json" +
      "&q=" +
      encodeURIComponent(mgQuery) +
      "&addressdetails=1" +
      "&limit=5" +
      "&countrycodes=br" +
      "&viewbox=" +
      viewbox +
      "&bounded=1";

    fetch(url, { headers: { "Accept-Language": "pt-BR" } })
      .then((r) => r.json())
      .then((results) => {
        if (!results || results.length === 0) {
          resultsContainer.innerHTML =
            '<p class="search-message">Nenhum resultado encontrado em Minas Gerais.</p>';
          return;
        }
        const list = document.createElement("ul");
        list.className = "search-results-list";
        results.forEach((result) => {
          const li = document.createElement("li");
          li.className = "search-result-item";
          li.textContent = result.display_name;
          li.addEventListener("click", () => {
            const lat = parseFloat(result.lat);
            const lon = parseFloat(result.lon);
            if (searchMarker) map.removeLayer(searchMarker);
            searchMarker = L.marker([lat, lon]).addTo(map);
            searchMarker
              .bindPopup("<strong>" + result.display_name + "</strong>")
              .openPopup();
            map.setView([lat, lon], 15);
          });
          list.appendChild(li);
        });
        resultsContainer.innerHTML = "";
        resultsContainer.appendChild(list);
      })
      .catch((err) => {
        console.error("Erro ao buscar local:", err);
        resultsContainer.innerHTML =
          '<p class="search-message">Erro na busca. Tente novamente.</p>';
      });
  }

  button.addEventListener("click", performSearch);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") performSearch();
  });
}

window.initSearch = initSearch;
