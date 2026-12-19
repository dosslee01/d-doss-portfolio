(function () {
  const welcome = document.getElementById("desk-welcome");
  if (!welcome || !welcome.showModal) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  welcome.showModal();
  setTimeout(function () {
    welcome.close();
    welcome.remove();
  }, reduced ? 1000 : 2850);
})();
