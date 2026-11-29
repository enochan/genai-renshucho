(function () {
  var whats = {
    nippou: {
      label: "日報の下書き",
      lines: ["午前は、袋づめをしました。", "午後は、数の確認をしました。", "終わった数を、用紙に書きました。"]
    },
    thanks: {
      label: "お礼のメール",
      lines: ["今日は、やり方を教えていただき、ありがとうございました。", "分からないことは、その場で聞きます。", "これからも、よろしくお願いします。"]
    },
    steps: {
      label: "作業の手順",
      lines: ["まず、袋を広げます。", "次に、部品を3つ入れます。", "最後に、口を閉じて、箱に置きます。"]
    }
  };
  var whos = {
    staff: "支援員",
    work: "職場の人",
    peer: "同じ訓練の仲間"
  };
  var shapes = {
    lines5: "5行くらいの文",
    bullets: "箇条書き3つ",
    polite: "敬語の短いメール"
  };
  var vagueReply = "今日はいい天気です。がんばりましょう。\n何かあれば、声をかけてください。\n素敵な一日になりますように。";
  var built = { prompt: "", reply: "" };

  function replyFor(whatKey, whoKey, shapeKey) {
    var open = {
      staff: "支援員の方へ。",
      work: "ご担当者さま。",
      peer: "みんなへ。"
    }[whoKey];
    var lines = whats[whatKey].lines;
    if (shapeKey === "bullets") {
      return open + "\n" + lines.map(function (line) { return "・" + line; }).join("\n");
    }
    if (shapeKey === "polite") {
      var closeLine = whoKey === "peer" ? "よろしくお願いします。" : "よろしくお願いいたします。";
      return open + "\nお世話になっております。\n" + lines.join("\n") + "\n" + closeLine;
    }
    return open + "\n" + lines.join("\n") + "\n以上です。";
  }

  function promptFor(whatKey, whoKey, shapeKey) {
    return whos[whoKey] + "に渡す、" + whats[whatKey].label + "を、" + shapes[shapeKey] + "で作ってください。個人の名前は入れないでください。";
  }

  StageApp.start({
    id: "clear-request",
    steps: [
      {
        short: "説明",
        title: "3つを入れる",
        mount: function (panel, api) {
          UI.append(panel, [
            UI.para("頼み方が短いと、返事も、的が合いません。"),
            UI.para("次の3つを入れると、伝わりやすくなります。"),
            UI.para("1. 何を作るか。"),
            UI.para("2. 誰向けか。"),
            UI.para("3. どんな形か。たとえば<ruby>箇条書き<rp>（</rp><rt>かじょうがき</rt><rp>）</rp></ruby>や、<ruby>敬語<rp>（</rp><rt>けいご</rt><rp>）</rp></ruby>です。"),
            UI.para("このあとの返事は、練習用の作り物です。")
          ]);
          api.allowNext(true);
        }
      },
      {
        short: "あいまい",
        title: "あいまいな頼み",
        mount: function (panel, api) {
          UI.append(panel, [
            UI.para("まず、「いい感じの文章を書いて」だけ送ってみましょう。"),
            UI.para("返事は、作り物です。")
          ]);
          var chat = UI.createChat({});
          var button = UI.el("button", { type: "button", class: "primary", text: "あいまいな文を送る" });
          button.addEventListener("click", function () {
            if (button.getAttribute("aria-pressed") === "true") return;
            button.setAttribute("aria-pressed", "true");
            chat.push("user", "いい感じの文章を書いて");
            chat.push("ai", vagueReply);
            api.allowNext(true);
          });
          panel.appendChild(chat.root);
          panel.appendChild(button);
        }
      },
      {
        short: "組み立て",
        title: "3つ選んで送る",
        mount: function (panel, api) {
          var picked = { what: "", who: "", shape: "" };
          var preview = UI.el("p", {
            class: "copy-text",
            "aria-live": "polite",
            text: "3つ選ぶと、頼みの文がここに出ます。"
          });
          var region = UI.live("feedback");
          var sent = false;

          function fieldset(name, legend, options) {
            var box = UI.el("fieldset");
            box.appendChild(UI.el("legend", { text: legend }));
            options.forEach(function (option) {
              var input = UI.el("input", { type: "radio", name: name, value: option.value });
              input.addEventListener("change", function () {
                picked[name] = option.value;
                sent = false;
                if (picked.what && picked.who && picked.shape) {
                  preview.textContent = promptFor(picked.what, picked.who, picked.shape);
                }
                region.textContent = "";
              });
              var label = UI.el("label", { class: "choice", children: [input, option.label] });
              box.appendChild(label);
            });
            return box;
          }

          var send = UI.el("button", { type: "button", class: "primary", text: "組み立てた文を送る" });
          var chat = UI.createChat({});
          send.addEventListener("click", function () {
            if (!picked.what || !picked.who || !picked.shape) {
              region.className = "feedback retry";
              region.textContent = "3つとも選んでから、送ってください。";
              return;
            }
            chat.clearLog();
            built.prompt = promptFor(picked.what, picked.who, picked.shape);
            built.reply = replyFor(picked.what, picked.who, picked.shape);
            preview.textContent = built.prompt;
            chat.push("user", built.prompt);
            chat.push("ai", built.reply);
            send.setAttribute("aria-pressed", "true");
            sent = true;
            region.className = "feedback ok";
            region.textContent = "返事が返りました。練習用の作り物です。次へで、あいまいな頼みと見比べます。";
            api.allowNext(true);
          });

          UI.append(panel, [
            UI.para("何を、誰向けに、どんな形で、を1つずつ選んでください。"),
            fieldset("what", "何を作りますか", [
              { value: "nippou", label: "日報の下書き" },
              { value: "thanks", label: "お礼のメール" },
              { value: "steps", label: "作業の手順" }
            ]),
            fieldset("who", "誰向けですか", [
              { value: "staff", label: "支援員" },
              { value: "work", label: "職場の人" },
              { value: "peer", label: "同じ訓練の仲間" }
            ]),
            fieldset("shape", "どんな形にしますか", [
              { value: "lines5", label: "5行くらいの文" },
              { value: "bullets", label: "箇条書き3つ" },
              { value: "polite", label: "敬語の短いメール" }
            ]),
            preview,
            send,
            region,
            chat.root
          ]);
        }
      },
      {
        short: "見比べ",
        title: "見比べる",
        mount: function (panel, api) {
          var clearPrompt = built.prompt || "職場の人に渡す、日報の下書きを、箇条書き3つで作ってください。個人の名前は入れないでください。";
          var clearReply = built.reply || replyFor("nippou", "work", "bullets");
          var button = UI.el("button", { type: "button", class: "primary", text: "違いを確認した" });
          button.addEventListener("click", function () {
            button.setAttribute("aria-pressed", "true");
            api.allowNext(true);
          });
          panel.appendChild(UI.para("上は、あいまいな頼みです。下は、3つを入れた頼みです。狭い画面では、上下に並びます。"));
          panel.appendChild(UI.para("長い方がよい、とは限りません。頼んだことに合っているかを見ます。"));
          var compare = UI.el("div", { class: "compare" });
          compare.appendChild(UI.el("section", {
            "aria-labelledby": "vague-title",
            children: [
              UI.el("h3", { id: "vague-title", text: "あいまいな頼み" }),
              UI.el("p", { class: "prompt-line", text: "いい感じの文章を書いて" }),
              UI.el("div", { class: "msg msg-ai", children: [
                UI.el("p", { class: "msg-who", text: "練習用の返事" }),
                UI.el("p", { class: "msg-body", text: vagueReply })
              ] })
            ]
          }));
          compare.appendChild(UI.el("section", {
            "aria-labelledby": "clear-title",
            children: [
              UI.el("h3", { id: "clear-title", text: "組み立てた頼み" }),
              UI.el("p", { class: "prompt-line", text: clearPrompt }),
              UI.el("div", { class: "msg msg-ai", children: [
                UI.el("p", { class: "msg-who", text: "練習用の返事" }),
                UI.el("p", { class: "msg-body", text: clearReply })
              ] })
            ]
          }));
          panel.appendChild(compare);
          panel.appendChild(UI.para("どちらも、練習用の作り物です。"));
          panel.appendChild(button);
        }
      },
      {
        short: "本物",
        title: "たしかめる",
        mount: function (panel, api) {
          UI.mountQuiz(panel, [
            {
              prompt: "伝わりやすい頼み方は、どちらですか。",
              choices: [
                { label: "いい感じの文章を書いて", ok: false, hint: "もう一度選びましょう。何を、誰向けに、どんな形で、が入っている方です。" },
                { label: "職場の人向けに、日報を、箇条書き3つで書いて", ok: true }
              ]
            }
          ], function () {
            panel.innerHTML = "";
            api.setTitle("本物でやってみよう");
            UI.mountRealWorld(panel, {
              intro: [
                UI.para("その通りです。何を、誰向けに、どんな形で、を入れます。"),
                UI.para("下の文は、さっき組み立てた頼みです。選んでいないときは、例の文です。"),
                UI.para("個人の名前は入れないでください。画面の細かい違いや料金は、ここでは断定しません。")
              ],
              prompt: built.prompt || "職場の人に渡す、日報の下書きを、箇条書き3つで作ってください。個人の名前は入れないでください。",
              confirmLabel: "3つを入れて頼むと確認した",
              onConfirm: function () {
                api.allowNext(true);
              }
            });
          });
        }
      }
    ]
  });
})();
