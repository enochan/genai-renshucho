(function (global) {
  function start(config) {
    var index = 0;
    var finished = false;
    var title = document.querySelector("[data-step-title]");
    var panel = document.querySelector("[data-step-panel]");
    var status = document.querySelector("[data-step-status]");
    var dots = document.querySelector("[data-step-dots]");
    var nextBtn = document.querySelector("[data-next]");
    var prevBtn = document.querySelector("[data-prev]");

    if (Progress.isCleared(config.id)) {
      var slot = document.querySelector("[data-already]");
      if (slot) {
        slot.appendChild(UI.el("p", {
          class: "already",
          text: "このステージには、もうスタンプが付いています。もう一度やって、かまいません。"
        }));
      }
    }

    function allowNext(on) {
      nextBtn.disabled = !on;
    }

    function setTitle(text, focus) {
      title.textContent = text;
      if (focus) {
        title.setAttribute("tabindex", "-1");
        title.focus();
      }
    }

    function paintDots() {
      dots.innerHTML = "";
      config.steps.forEach(function (step, stepIndex) {
        var item = UI.el("li", { text: step.short });
        if (stepIndex === index) item.setAttribute("aria-current", "step");
        dots.appendChild(item);
      });
    }

    var api = {
      allowNext: allowNext,
      setTitle: function (text) {
        setTitle(text, true);
      }
    };

    function paint(focusTitle) {
      var step = config.steps[index];
      var last = index === config.steps.length - 1;
      status.textContent = "ステップ " + (index + 1) + " / " + config.steps.length;
      setTitle(step.title, focusTitle);
      panel.innerHTML = "";
      prevBtn.hidden = false;
      nextBtn.hidden = false;
      prevBtn.disabled = index === 0;
      nextBtn.textContent = last ? "スタンプを付ける" : "次へ";
      allowNext(false);
      paintDots();
      step.mount(panel, api);
    }

    nextBtn.addEventListener("click", function () {
      if (nextBtn.disabled || finished) return;
      if (index === config.steps.length - 1) {
        finished = true;
        Progress.clearStage(config.id);
        status.textContent = "できました。";
        setTitle("できました", true);
        panel.innerHTML = "";
        UI.append(panel, [
          UI.el("p", { class: "stamp stamp-lg", text: "できた" }),
          UI.el("p", { text: "マップにスタンプを付けました。もう一度、最初からやることもできます。" }),
          UI.el("a", { class: "back-link", href: "./index.html", text: "マップへ戻る" })
        ]);
        prevBtn.hidden = true;
        nextBtn.hidden = true;
        Array.prototype.forEach.call(dots.children, function (item) {
          item.removeAttribute("aria-current");
        });
        return;
      }
      index += 1;
      paint(true);
    });

    prevBtn.addEventListener("click", function () {
      if (index === 0 || finished) return;
      index -= 1;
      paint(true);
    });

    paint(false);
  }

  global.StageApp = { start: start };
})(window);
