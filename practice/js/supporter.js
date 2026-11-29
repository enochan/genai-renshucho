(function () {
  var button = document.querySelector("[data-supporter-toggle]");
  var panel = document.querySelector("[data-supporter-panel]");
  if (!button || !panel) return;
  button.addEventListener("click", function () {
    var open = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", open ? "false" : "true");
    panel.hidden = open;
    button.textContent = open ? "支援者メモを見る" : "支援者メモを閉じる";
  });
})();
