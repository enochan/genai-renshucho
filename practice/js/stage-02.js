(function () {
  var saved = {
    firstUser: "",
    firstAi: "",
    followUser: "",
    followAi: ""
  };
  var firstReply = "おはようございます。今日も一日、よろしくお願いします。分からないことは、すぐに確認します。";
  var shortReply = "おはようございます。今日もよろしくお願いします。";

  StageApp.start({
    id: "first-chat",
    steps: [
      {
        short: "説明",
        title: "チャットの流れ",
        mount: function (panel, api) {
          UI.append(panel, [
            UI.para("チャットは、下の欄に文を書いて、<ruby>送信<rp>（</rp><rt>そうしん</rt><rp>）</rp></ruby>を押すと、返事が返ります。"),
            UI.para("このサイトの返事は、練習用の作り物です。決まった文が返ります。"),
            UI.para("流れは、書く、送る、読む、続きを頼む、です。"),
            UI.para("話題が変わるときは、新しいチャットを作ります。")
          ]);
          api.allowNext(true);
        }
      },
      {
        short: "送る",
        title: "送って、読む",
        mount: function (panel, api) {
          UI.append(panel, [
            UI.para("練習の文を入れて、送信を押してください。"),
            UI.para("入れる文は、「朝礼で使うあいさつを、2文で作ってください。」です。"),
            UI.para("自分で書き換えても、練習になります。返事は作り物です。")
          ]);
          var chat = UI.createChat({
            composer: true,
            inputId: "chat-first",
            fillLabel: "練習の文を入れる",
            fillText: "朝礼で使うあいさつを、2文で作ってください。",
            replyFor: function () {
              return firstReply;
            },
            onSent: function (text, reply) {
              saved.firstUser = text;
              saved.firstAi = reply;
              api.allowNext(true);
            }
          });
          panel.appendChild(chat.root);
        }
      },
      {
        short: "もう一度",
        title: "もう一度聞く",
        mount: function (panel, api) {
          var messages = [];
          if (saved.firstUser) {
            messages.push({ kind: "user", text: saved.firstUser });
            messages.push({ kind: "ai", text: saved.firstAi });
          }
          UI.append(panel, [
            UI.para("同じチャットのまま、続きを頼んでみましょう。"),
            UI.para("入れる文は、「もっと短くしてください。」です。")
          ]);
          var chat = UI.createChat({
            messages: messages,
            composer: true,
            inputId: "chat-follow",
            fillLabel: "続きの文を入れる",
            fillText: "もっと短くしてください。",
            replyFor: function () {
              return shortReply;
            },
            onSent: function (text, reply) {
              saved.followUser = text;
              saved.followAi = reply;
              api.allowNext(true);
            }
          });
          panel.appendChild(chat.root);
        }
      },
      {
        short: "新しい",
        title: "話題を分ける",
        mount: function (panel, api) {
          var messages = [];
          if (saved.firstUser) {
            messages.push({ kind: "user", text: saved.firstUser });
            messages.push({ kind: "ai", text: saved.firstAi });
          }
          if (saved.followUser) {
            messages.push({ kind: "user", text: saved.followUser });
            messages.push({ kind: "ai", text: saved.followAi });
          }
          if (!messages.length) {
            messages.push({ kind: "user", text: "朝礼で使うあいさつを、2文で作ってください。" });
            messages.push({ kind: "ai", text: firstReply });
          }
          UI.append(panel, [
            UI.para("下には、前の会話が残っています。"),
            UI.para("話題が変わるときは、新しいチャットを作ります。前の文が混ざりにくくなります。")
          ]);
          var chat = UI.createChat({ messages: messages });
          var button = UI.el("button", { type: "button", class: "primary", text: "新しいチャットを作る" });
          button.addEventListener("click", function () {
            if (button.getAttribute("aria-pressed") === "true") return;
            button.setAttribute("aria-pressed", "true");
            chat.clearLog();
            chat.push("note", "新しいチャットになりました。前の文は、この画面から消えました。");
            api.allowNext(true);
          });
          panel.appendChild(chat.root);
          panel.appendChild(button);
        }
      },
      {
        short: "たしかめる",
        title: "たしかめる",
        mount: function (panel, api) {
          UI.mountQuiz(panel, [
            {
              prompt: "話題が変わるときは、どうするとよいですか。",
              choices: [
                { label: "前の話のまま、送り続ける", ok: false, hint: "もう一度選びましょう。話題が変わるときは、新しいチャットを作ります。" },
                { label: "話題が変わったら、新しいチャットを作る", ok: true },
                { label: "パスワードを一緒に送る", ok: false, hint: "もう一度選びましょう。パスワードは送りません。" }
              ]
            }
          ], function () {
            panel.innerHTML = "";
            api.setTitle("本物でやってみよう");
            UI.mountRealWorld(panel, {
              intro: [
                UI.para("その通りです。話題が変わったら、新しいチャットを作ります。"),
                UI.para("Gemini も、ChatGPT も、文を書いて送ると返事が返ります。"),
                UI.para("新しいチャットのボタンの名前や場所は、ツールや更新で違います。ここでは断定しません。"),
                UI.para("料金や、細かい設定も、ここでは断定しません。"),
                UI.para("名前は入れないで、下の文だけを使ってみましょう。")
              ],
              prompt: "朝礼で使うあいさつを、2文で作ってください。名前は入れないでください。",
              confirmLabel: "名前は入れないと確認した",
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
