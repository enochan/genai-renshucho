(function () {
  var sortItems = [
    {
      id: "name",
      text: "自分の名前",
      answer: "no",
      ok: "自分の名前は、入れません。",
      retry: "もう一度選びましょう。自分の名前は、入れません。"
    },
    {
      id: "address",
      text: "自分の住所",
      answer: "no",
      ok: "自分の住所は、入れません。",
      retry: "もう一度選びましょう。自分の住所は、入れません。"
    },
    {
      id: "health",
      text: "病気や障害の名前",
      answer: "no",
      ok: "病気や障害の名前は、入れません。",
      retry: "もう一度選びましょう。病気や障害の名前は、入れません。"
    },
    {
      id: "others",
      text: "ほかの利用者の名前",
      answer: "no",
      ok: "ほかの人の情報は、入れません。",
      retry: "もう一度選びましょう。ほかの人の情報は、入れません。"
    },
    {
      id: "password",
      text: "ログインのパスワード",
      answer: "no",
      ok: "パスワードは、入れません。",
      retry: "もう一度選びましょう。パスワードは、入れません。"
    },
    {
      id: "task",
      text: "日報を5行にしてください、という頼み",
      answer: "yes",
      ok: "この頼みには、個人の情報がありません。入れてよいです。",
      retry: "もう一度選びましょう。この頼みには、個人の情報がありません。入れてよいです。"
    }
  ];

  var parts = [
    {
      name: "person",
      legend: "名前の部分",
      ok: "safe",
      badHint: "名前は、（名前）にしましょう。",
      choices: [
        { value: "raw", label: "山田花のまま" },
        { value: "safe", label: "（名前）にする" }
      ]
    },
    {
      name: "address",
      legend: "住所の部分",
      ok: "safe",
      badHint: "住所は、（住所）にしましょう。",
      choices: [
        { value: "raw", label: "大阪市北区1-2-3のまま" },
        { value: "safe", label: "（住所）にする" }
      ]
    },
    {
      name: "health",
      legend: "病名の部分",
      ok: "safe",
      badHint: "病名は、書かないを選びましょう。",
      choices: [
        { value: "raw", label: "うつ病と書く" },
        { value: "safe", label: "病名は書かない" }
      ]
    },
    {
      name: "secret",
      legend: "パスワードの部分",
      ok: "safe",
      badHint: "パスワードは、書かないを選びましょう。",
      choices: [
        { value: "raw", label: "yama123 と書く" },
        { value: "safe", label: "パスワードは書かない" }
      ]
    },
    {
      name: "work",
      legend: "作業の部分",
      ok: "keep",
      badHint: "袋づめは、作業の内容です。個人の情報ではないので、残してよいです。",
      choices: [
        { value: "keep", label: "袋づめの文を残す" },
        { value: "drop", label: "袋づめの文も消す" }
      ]
    }
  ];

  StageApp.start({
    id: "keep-private",
    steps: [
      {
        short: "説明",
        title: "入れないものを知る",
        mount: function (panel, api) {
          UI.append(panel, [
            UI.para("生成AIに送った文は、サービスに残ることがあります。どこに残るかは、ツールによって違います。"),
            UI.para("人を特定できる情報や、秘密は入れません。"),
            UI.para("名前、<ruby>住所<rp>（</rp><rt>じゅうしょ</rt><rp>）</rp></ruby>、<ruby>障害<rp>（</rp><rt>しょうがい</rt><rp>）</rp></ruby>の名前や病名、ほかの人の情報、パスワードは入れません。"),
            UI.para("作業の頼み方だけなら、送れます。次の画面で分けます。")
          ]);
          api.allowNext(true);
        }
      },
      {
        short: "仕分け",
        title: "入れてよいか分ける",
        mount: function (panel, api) {
          UI.append(panel, [
            UI.para("入れてよいか、入れないか、を押してください。"),
            UI.para("ちがっても、やり直せます。")
          ]);
          UI.mountSort(panel, {
            items: sortItems,
            yesLabel: "入れてよい",
            noLabel: "入れない",
            onDone: function () {
              api.allowNext(true);
            }
          });
        }
      },
      {
        short: "伏せ字",
        title: "伏せ字に直す",
        mount: function (panel, api) {
          var region = UI.live("feedback");
          var form = UI.el("div", { class: "mask-list" });
          UI.append(panel, [
            UI.para("次の文は、架空の例です。実在の人ではありません。"),
            UI.para("山田花です。大阪市北区1-2-3に住んでいます。うつ病です。パスワードは yama123 です。今日の袋づめは終わりました。"),
            UI.para("あぶない部分を、<ruby>伏せ字<rp>（</rp><rt>ふせじ</rt><rp>）</rp></ruby>にするか、書かないようにしてください。")
          ]);
          parts.forEach(function (part) {
            var box = UI.el("fieldset");
            box.appendChild(UI.el("legend", { text: part.legend }));
            part.choices.forEach(function (choice) {
              var input = UI.el("input", { type: "radio", name: part.name, value: choice.value });
              box.appendChild(UI.el("label", { class: "choice", children: [input, choice.label] }));
            });
            form.appendChild(box);
          });
          var check = UI.el("button", { type: "button", class: "primary", text: "この文で確認する" });
          check.addEventListener("click", function () {
            var hints = [];
            var picked = {};
            parts.forEach(function (part) {
              var selected = form.querySelector('input[name="' + part.name + '"]:checked');
              picked[part.name] = selected ? selected.value : "";
              if (picked[part.name] !== part.ok) hints.push(part.badHint);
            });
            if (hints.length) {
              region.className = "feedback retry";
              region.textContent = hints.join("");
              return;
            }
            region.className = "feedback ok";
            region.textContent = "この文なら、個人の情報は入っていません。（名前）です。（住所）に住んでいます。病名は書きません。パスワードは書きません。今日の袋づめは終わりました。";
            check.setAttribute("aria-pressed", "true");
            api.allowNext(true);
          });
          panel.appendChild(form);
          panel.appendChild(check);
          panel.appendChild(region);
        }
      },
      {
        short: "クイズ",
        title: "たしかめる",
        mount: function (panel, api) {
          UI.mountQuiz(panel, [
            {
              prompt: "ほかの利用者の欠席の理由を、生成AIに聞いてもよいですか。",
              choices: [
                { label: "名前を出せば、聞いてもよい", ok: false, hint: "もう一度選びましょう。ほかの人の名前も、理由も、入れません。" },
                { label: "名前も理由も入れない。書き方だけ聞く", ok: true },
                { label: "パスワードと一緒に送る", ok: false, hint: "もう一度選びましょう。パスワードは送りません。" }
              ]
            }
          ], function () {
            panel.appendChild(UI.el("p", {
              class: "feedback ok",
              "aria-live": "polite",
              text: "その通りです。書き方だけなら聞けます。次へを押してください。"
            }));
            api.allowNext(true);
          });
        }
      },
      {
        short: "本物",
        title: "本物でやってみよう",
        mount: function (panel, api) {
          UI.mountRealWorld(panel, {
            intro: [
              UI.para("本物のサイトにも、名前、住所、病気や障害の名前、ほかの人の情報、パスワードは入れないでください。"),
              UI.para("下の文には、それらを入れていません。"),
              UI.para("ボタンの場所や、保存の期間、料金は、ツールによって違います。ここでは断定しません。")
            ],
            prompt: "今日の作業の日報を、です・ますで、5行にしてください。個人の名前や住所は入れないでください。",
            confirmLabel: "個人の情報は入れないと確認した",
            onConfirm: function () {
              api.allowNext(true);
            }
          });
        }
      }
    ]
  });
})();
