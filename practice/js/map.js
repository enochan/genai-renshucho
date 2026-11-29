(function () {
  var ids = ["intro", "keep-private", "first-chat", "clear-request"];

  function render() {
    var data = Progress.load();
    var count = 0;
    ids.forEach(function (id) {
      var card = document.querySelector('[data-stage-id="' + id + '"]');
      if (!card) return;
      var cleared = Boolean(data.cleared[id]);
      if (cleared) count += 1;
      card.setAttribute("data-cleared", cleared ? "true" : "false");
      var stamp = card.querySelector("[data-stamp]");
      if (stamp) stamp.hidden = !cleared;
    });
    var summary = document.getElementById("progress-summary");
    summary.textContent = "4個のうち、" + count + "個できています。";
  }

  var open = document.getElementById("reset-open");
  var panel = document.getElementById("reset-panel");
  var apply = document.getElementById("reset-do");
  var cancel = document.getElementById("reset-cancel");

  open.addEventListener("click", function () {
    panel.hidden = false;
    apply.focus();
  });

  cancel.addEventListener("click", function () {
    panel.hidden = true;
    open.focus();
  });

  apply.addEventListener("click", function () {
    Progress.reset();
    panel.hidden = true;
    render();
    open.focus();
  });

  render();
})();
