
document.addEventListener("DOMContentLoaded", function () {
  if (window.initMap) window.initMap();
  setTimeout(() => {
    if (window.initSearch) window.initSearch();
    if (window.initUI) window.initUI();
  }, 300);
});
