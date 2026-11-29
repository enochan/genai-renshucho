(function (global) {
  function el(tag, attrs) {
    var node = document.createElement(tag);
    var children = [];
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        var value = attrs[key];
        if (value == null || value === false) return;
        if (key === "class") node.className = value;
        else if (key === "text") node.textContent = value;
        else if (key === "html") node.innerHTML = value;
        else if (key === "children") children = value;
        else node.setAttribute(key, value === true ? "" : String(value));
      });
    }
    children.forEach(function (child) {
      if (!child) return;
      node.appendChild(typeof child === "string" ? document.createTextNode(child) : child);
    });
    return node;
  }

  function append(parent, nodes) {
    nodes.forEach(function (node) {
      if (node) parent.appendChild(node);
    });
  }

  function para(html, className) {
    return el("p", { class: className || "", html: html });
  }

  function live(className) {
    return el("p", { class: className || "feedback", "aria-live": "polite" });
  }

  function mountSort(panel, config) {
    var done = {};
    var finished = false;
    var count = el("p", { id: "sort-count", text: config.items.length + "個のうち、0個できました。" });
    var region = live("feedback");
    var list = el("div", { class: "sort-list" });

    config.items.forEach(function (item) {
      var titleId = "sort-" + item.id;
      var title = el("h3", { id: titleId, text: item.text });
      var result = el("p", { class: "card-result" });
      var group = el("div", {
        class: "choice-row",
        role: "group",
        "aria-labelledby": titleId
      });
      [
        { key: "yes", label: config.yesLabel },
        { key: "no", label: config.noLabel }
      ].forEach(function (choice) {
        var button = el("button", { type: "button", text: choice.label });
        button.addEventListener("click", function () {
          if (done[item.id]) return;
          if (item.answer !== choice.key) {
            region.className = "feedback retry";
            region.textContent = item.retry;
            return;
          }
          done[item.id] = true;
          result.textContent = item.ok;
          region.className = "feedback ok";
          region.textContent = item.ok;
          Array.prototype.forEach.call(group.querySelectorAll("button"), function (node) {
            node.disabled = true;
          });
          button.disabled = true;
          button.setAttribute("aria-pressed", "true");
          var n = Object.keys(done).length;
          count.textContent = config.items.length + "個のうち、" + n + "個できました。";
          if (!finished && n === config.items.length) {
            finished = true;
            config.onDone();
          }
        });
        group.appendChild(button);
      });
      list.appendChild(el("article", { class: "sort-card", children: [title, group, result] }));
    });

    append(panel, [count, list, region]);
  }

  function mountQuiz(panel, questions, onDone) {
    var index = 0;

    function paint() {
      panel.innerHTML = "";
      var question = questions[index];
      var lead = el("p", { id: "quiz-q", class: "quiz-q", text: question.prompt });
      var group = el("div", { class: "stack", role: "group", "aria-labelledby": "quiz-q" });
      var region = live("feedback");
      question.choices.forEach(function (choice) {
        var button = el("button", { type: "button", class: "block", text: choice.label });
        button.addEventListener("click", function () {
          if (!choice.ok) {
            region.className = "feedback retry";
            region.textContent = choice.hint;
            return;
          }
          if (index === questions.length - 1) {
            onDone();
            return;
          }
          index += 1;
          paint();
          var next = panel.querySelector("#quiz-q");
          if (next) {
            next.setAttribute("tabindex", "-1");
            next.focus();
          }
        });
        group.appendChild(button);
      });
      append(panel, [lead, group, region]);
    }

    paint();
  }

  function createChat(options) {
    var root = el("div", { class: "chat" });
    var banner = el("p", {
      class: "fake-banner",
      role: "note",
      text: "これは練習用の作り物です。本物のAIではありません。"
    });
    var log = el("div", { class: "chat-log", role: "log", "aria-label": "練習用の会話" });
    root.appendChild(banner);
    root.appendChild(log);

    function push(kind, text) {
      var item = el("div", { class: "msg msg-" + kind });
      if (kind !== "note") {
        item.appendChild(el("p", { class: "msg-who", text: kind === "user" ? "あなた" : "練習用の返事" }));
      }
      item.appendChild(el("p", { class: "msg-body", text: text }));
      log.appendChild(item);
    }

    (options.messages || []).forEach(function (message) {
      push(message.kind, message.text);
    });

    if (options.composer) {
      var form = el("form", { class: "composer" });
      var region = live("feedback");
      var fill = el("button", { type: "button", text: options.fillLabel });
      var label = el("label", { for: options.inputId, text: "送る文" });
      var area = el("textarea", { id: options.inputId, name: options.inputId, rows: "4", autocomplete: "off" });
      var send = el("button", { type: "submit", class: "primary", text: "送信" });

      function sync() {
        send.disabled = area.value.trim() === "";
      }

      fill.addEventListener("click", function () {
        area.value = options.fillText;
        area.dispatchEvent(new Event("input", { bubbles: true }));
        area.focus();
      });
      area.addEventListener("input", sync);
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        var text = area.value.trim();
        if (!text) {
          region.className = "feedback retry";
          region.textContent = "文を入れてから、送信を押してください。";
          return;
        }
        push("user", text);
        area.value = "";
        sync();
        var reply = options.replyFor(text);
        push("ai", reply);
        region.className = "feedback ok";
        region.textContent = "返事が返りました。練習用の作り物です。読んでから、次へ進んでください。";
        if (options.onSent) options.onSent(text, reply);
      });
      sync();
      append(form, [fill, label, area, send, region]);
      root.appendChild(form);
    }

    return {
      root: root,
      push: push,
      clearLog: function () {
        log.innerHTML = "";
      }
    };
  }

  function mountRealWorld(panel, options) {
    var region = live("feedback");
    var copy = el("p", { class: "copy-text", text: options.prompt });
    var copyButton = el("button", { type: "button", text: "文をコピーする" });
    var confirm = el("button", { type: "button", class: "primary", text: options.confirmLabel });
    var list = el("ul", { class: "link-list" });
    [
      ["https://gemini.google.com/", "Gemini を開く（外部のサイト、新しいタブ）"],
      ["https://chatgpt.com/", "ChatGPT を開く（外部のサイト、新しいタブ）"]
    ].forEach(function (item) {
      var link = el("a", {
        href: item[0],
        target: "_blank",
        rel: "noopener noreferrer",
        text: item[1]
      });
      list.appendChild(el("li", { children: [link] }));
    });

    copyButton.addEventListener("click", function () {
      var show = function (message, ok) {
        region.className = ok ? "feedback ok" : "feedback retry";
        region.textContent = message;
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(options.prompt).then(function () {
          show("コピーしました。名前や住所は、足さないでください。", true);
        }).catch(function () {
          show("コピーできませんでした。上の文を選択して、自分でコピーしてください。", false);
        });
        return;
      }
      show("コピーできませんでした。上の文を選択して、自分でコピーしてください。", false);
    });

    confirm.addEventListener("click", function () {
      if (confirm.getAttribute("aria-pressed") === "true") return;
      confirm.setAttribute("aria-pressed", "true");
      region.className = "feedback ok";
      region.textContent = "確認できました。よければ、スタンプを付けてください。";
      options.onConfirm();
    });

    append(panel, options.intro || []);
    append(panel, [
      el("h3", { text: "コピーする文" }),
      copy,
      copyButton,
      el("h3", { text: "本物のサイト" }),
      el("p", { text: "ここから先は、この練習サイトの外です。リンク先の画面やボタンの名前は、時期によって変わります。" }),
      list,
      confirm,
      region
    ]);
  }

  global.UI = {
    el: el,
    append: append,
    para: para,
    live: live,
    mountSort: mountSort,
    mountQuiz: mountQuiz,
    createChat: createChat,
    mountRealWorld: mountRealWorld
  };
})(window);
