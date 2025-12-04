
function initUI() {
  const sidebar = document.getElementById("sidebar");
  const mobileToggle = document.getElementById("mobile-menu-toggle");
  const closeSidebarBtn = document.getElementById("toggle-sidebar-btn");

  if (mobileToggle && sidebar) {
    mobileToggle.addEventListener("click", () => {
      sidebar.classList.add("sidebar-open");
    });
  }
  if (closeSidebarBtn && sidebar) {
    closeSidebarBtn.addEventListener("click", () => {
      sidebar.classList.remove("sidebar-open");
    });
  }
}

window.initUI = initUI;
