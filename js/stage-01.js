(function () {
  var items = [
    {
      id: "draft",
      text: "文章の下書きを作る",
      answer: "yes",
      ok: "文章の下書きは、得意なことです。",
      retry: "もう一度選びましょう。文章の下書きは、得意なことです。"
    },
    {
      id: "shorten",
      text: "長い文章を短くする",
      answer: "yes",
      ok: "長い文章を短くするのは、得意なことです。",
      retry: "もう一度選びましょう。長い文章を短くするのは、得意なことです。"
    },
    {
      id: "ideas",
      text: "アイデアをいくつか出す",
      answer: "yes",
      ok: "アイデアを出すのは、得意なことです。",
      retry: "もう一度選びましょう。アイデアを出すのは、得意なことです。"
    },
    {
      id: "truth",
      text: "いつも本当のことを言う",
      answer: "no",
      ok: "いつも本当のことを言うのは、苦手です。間違えることがあります。",
      retry: "もう一度選びましょう。いつも本当のことを言うのは、苦手です。"
    },
    {
      id: "news",
      text: "今のニュースを、まちがえずに知る",
      answer: "no",
      ok: "今のニュースを、まちがえずに知るのは苦手です。",
      retry: "もう一度選びましょう。今のニュースを、まちがえずに知るのは苦手です。"
    },
    {
      id: "decide",
      text: "人が決めることを、代わりに決める",
      answer: "no",
      ok: "決めるのは人です。生成AIに、代わりに決めさせません。",
      retry: "もう一度選びましょう。決めるのは人です。"
    }
  ];

  StageApp.start({
    id: "intro",
    steps: [
      {
        short: "説明",
        title: "生成AIは道具です",
        mount: function (panel, api) {
          UI.append(panel, [
            UI.para("生成AIは、人の言葉を受け取って、文章を作って返す道具です。"),
            UI.para("人ではありません。気持ちはありません。"),
            UI.para("<ruby>得意<rp>（</rp><rt>とくい</rt><rp>）</rp></ruby>なことと、<ruby>苦手<rp>（</rp><rt>にがて</rt><rp>）</rp></ruby>なことがあります。"),
            UI.para("次の画面で、分けてみましょう。")
          ]);
          api.allowNext(true);
        }
      },
      {
        short: "仕分け",
        title: "得意と苦手を分ける",
        mount: function (panel, api) {
          UI.append(panel, [
            UI.para("それぞれのカードで、<ruby>得意<rp>（</rp><rt>とくい</rt><rp>）</rp></ruby>か、<ruby>苦手<rp>（</rp><rt>にがて</rt><rp>）</rp></ruby>かを押してください。"),
            UI.para("ちがっても、やり直せます。")
          ]);
          UI.mountSort(panel, {
            items: items,
            yesLabel: "得意",
            noLabel: "苦手",
            onDone: function () {
              api.allowNext(true);
            }
          });
        }
      },
      {
        short: "クイズ",
        title: "たしかめる",
        mount: function (panel, api) {
          UI.mountQuiz(panel, [
            {
              prompt: "生成AIは、人と同じように気持ちを持っていますか。",
              choices: [
                { label: "気持ちを持っている", ok: false, hint: "もう一度選びましょう。生成AIは道具です。気持ちはありません。" },
                { label: "気持ちは持っていない", ok: true },
                { label: "いつも怒っている", ok: false, hint: "もう一度選びましょう。気持ちそのものが、ありません。" }
              ]
            },
            {
              prompt: "生成AIの答えは、どうするとよいですか。",
              choices: [
                { label: "必ず正しいので、そのまま使う", ok: false, hint: "もう一度選びましょう。間違えることがあります。下書きとして、自分でたしかめます。" },
                { label: "下書きとして読んで、自分でたしかめる", ok: true },
                { label: "読まずに消すだけにする", ok: false, hint: "もう一度選びましょう。読まないと、使えるか分かりません。" }
              ]
            }
          ], function () {
            panel.appendChild(UI.el("p", {
              class: "feedback ok",
              "aria-live": "polite",
              text: "その通りです。次へを押してください。"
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
              UI.para("練習用の文を、本物のサイトに貼ってみましょう。"),
              UI.para("名前や住所は、足さないでください。"),
              UI.para("Gemini も ChatGPT も、文を書いて送ると返事が返ります。画面の細かい場所や料金は、ここでは断定しません。")
            ],
            prompt: "生成AIが得意なことを、3つ、短い文で教えてください。",
            confirmLabel: "下書きとして見ると確認した",
            onConfirm: function () {
              api.allowNext(true);
            }
          });
        }
      }
    ]
  });
})();
