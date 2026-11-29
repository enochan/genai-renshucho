import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const KEY = "ai-renshucho-progress-v1";
const shots = "/opt/cursor/artifacts";

let external = [];
let pageErrors = [];

test.beforeEach(async ({ page }) => {
  external = [];
  pageErrors = [];
  page.on("request", (request) => {
    const url = request.url();
    if (url.startsWith("data:") || url.startsWith("blob:")) return;
    let host = "";
    try {
      host = new URL(url).hostname;
    } catch (error) {
      external.push(url);
      return;
    }
    if (host !== "127.0.0.1" && host !== "localhost") external.push(url);
  });
  page.on("pageerror", (error) => {
    pageErrors.push(String(error));
  });
});

test.afterEach(() => {
  expect(external, external.join("\n")).toEqual([]);
  expect(pageErrors, pageErrors.join("\n")).toEqual([]);
});

async function expectNoOverflow(page) {
  const delta = await page.evaluate(() => {
    const root = document.documentElement;
    return Math.max(root.scrollWidth, document.body.scrollWidth) - root.clientWidth;
  });
  expect(delta).toBeLessThanOrEqual(1);
}

async function expectNoRootPaths(page) {
  const rooted = await page.evaluate(() => {
    return [...document.querySelectorAll("[href],[src]")]
      .map((node) => node.getAttribute("href") || node.getAttribute("src"))
      .filter((value) => value && value.startsWith("/"));
  });
  expect(rooted).toEqual([]);
}

async function expectClean(page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  const bad = results.violations.filter((item) => item.impact === "critical" || item.impact === "serious");
  const brief = bad.map((item) => {
    const node = item.nodes[0];
    return `${item.id} (${item.impact}): ${item.help}\n${node ? node.html : ""}`;
  }).join("\n\n");
  expect(bad, brief).toEqual([]);
}

async function next(page) {
  await page.getByRole("button", { name: "次へ", exact: true }).click();
}

async function finishReal(page, confirmName) {
  await expect(page.getByRole("link", { name: "Gemini を開く（外部のサイト、新しいタブ）" })).toHaveAttribute("href", "https://gemini.google.com/");
  await expect(page.getByRole("link", { name: "ChatGPT を開く（外部のサイト、新しいタブ）" })).toHaveAttribute("href", "https://chatgpt.com/");
  await page.getByRole("button", { name: confirmName, exact: true }).click();
  await page.getByRole("button", { name: "スタンプを付ける", exact: true }).click();
  await expect(page.getByRole("heading", { name: "できました", exact: true })).toBeVisible();
}

test("幅390pxではみ出さず、重大なアクセシビリティ問題がない", async ({ page }) => {
  test.setTimeout(180000);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("./");
  expect(page.url()).toContain("/practice/");
  await expect(page.getByRole("heading", { level: 1, name: /練習帖/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "個人情報" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "画面の操作" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "頼み方" })).toBeVisible();
  await expectNoRootPaths(page);
  await expectClean(page);
  await page.screenshot({ path: `${shots}/map-top.png`, fullPage: true });

  await page.getByRole("button", { name: "進捗をリセット" }).click();
  await expectClean(page);
  await page.getByRole("button", { name: "やめる" }).click();

  const pages = [
    ["stage-01.html", "AIってなに？"],
    ["stage-02.html", "はじめての質問"],
    ["stage-03.html", "伝わる頼み方"],
    ["stage-04.html", "入れてはいけない情報"]
  ];
  for (const [href, title] of pages) {
    await page.goto(href);
    await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
    await expect(page.locator("[data-step-status]")).toContainText("ステップ 1 /");
    await expectNoRootPaths(page);
    await expectClean(page);
    await page.getByRole("button", { name: "支援者メモを見る" }).click();
    await expect(page.getByRole("heading", { name: "ねらい" })).toBeVisible();
    await expectClean(page);
  }

  await page.goto("stage-01.html");
  await next(page);
  await expectClean(page);
  await page.screenshot({ path: `${shots}/stage-01.png`, fullPage: true });

  await page.goto("stage-02.html");
  await next(page);
  await page.getByRole("button", { name: "練習の文を入れる", exact: true }).click();
  await page.getByRole("button", { name: "送信", exact: true }).click();
  await expect(page.getByText("これは練習用の作り物です。本物のAIではありません。")).toBeVisible();
  await expectClean(page);
  await page.screenshot({ path: `${shots}/stage-02.png`, fullPage: true });

  await page.goto("stage-03.html");
  await next(page);
  await page.getByRole("button", { name: "あいまいな文を送る", exact: true }).click();
  await next(page);
  await expectClean(page);
  await page.getByRole("radio", { name: "日報の下書き", exact: true }).check();
  await page.getByRole("radio", { name: "職場の人", exact: true }).check();
  await page.getByRole("radio", { name: "箇条書き3つ", exact: true }).check();
  await page.getByRole("button", { name: "組み立てた文を送る", exact: true }).click();
  await next(page);
  await expect(page.getByRole("heading", { name: "あいまいな頼み" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "組み立てた頼み" })).toBeVisible();
  await page.screenshot({ path: `${shots}/stage-03.png`, fullPage: true });

  await page.goto("stage-04.html");
  await next(page);
  await expectClean(page);
  await page.screenshot({ path: `${shots}/stage-04.png`, fullPage: true });

  await page.setViewportSize({ width: 390, height: 844 });
  const narrow = ["./", "stage-01.html", "stage-02.html", "stage-03.html", "stage-04.html"];
  for (const href of narrow) {
    await page.goto(href);
    await expectNoOverflow(page);
    if (href !== "./") {
      await next(page);
      await expectNoOverflow(page);
    }
  }
  await page.goto("./");
  await page.screenshot({ path: `${shots}/map-390.png`, fullPage: true });
  await page.goto("stage-03.html");
  await next(page);
  await page.getByRole("button", { name: "あいまいな文を送る", exact: true }).click();
  await next(page);
  await page.getByRole("radio", { name: "日報の下書き", exact: true }).check();
  await page.getByRole("radio", { name: "職場の人", exact: true }).check();
  await page.getByRole("radio", { name: "箇条書き3つ", exact: true }).check();
  await page.getByRole("button", { name: "組み立てた文を送る", exact: true }).click();
  await next(page);
  await expectNoOverflow(page);
  await page.goto("stage-04.html");
  await next(page);
  const narrowSorts = [
    ["自分の名前", "入れない"],
    ["自分の住所", "入れない"],
    ["病気や障害の名前", "入れない"],
    ["ほかの利用者の名前", "入れない"],
    ["ログインのパスワード", "入れない"],
    ["日報を5行にしてください、という頼み", "入れてよい"]
  ];
  for (const [name, choice] of narrowSorts) {
    await page.getByRole("group", { name, exact: true }).getByRole("button", { name: choice, exact: true }).click();
  }
  await next(page);
  await expectNoOverflow(page);
});

test("4ステージを終えるとスタンプが残り、リセットで消える", async ({ page }) => {
  test.setTimeout(180000);
  await page.goto("stage-01.html");
  await next(page);
  const first = page.getByRole("group", { name: "文章の下書きを作る", exact: true });
  await first.getByRole("button", { name: "苦手", exact: true }).click();
  await expect(page.getByText("もう一度選びましょう。文章の下書きは、得意なことです。")).toBeVisible();
  await first.getByRole("button", { name: "得意", exact: true }).click();
  const rest = [
    ["長い文章を短くする", "得意"],
    ["アイデアをいくつか出す", "得意"],
    ["いつも本当のことを言う", "苦手"],
    ["今のニュースを、まちがえずに知る", "苦手"],
    ["人が決めることを、代わりに決める", "苦手"]
  ];
  for (const [name, choice] of rest) {
    await page.getByRole("group", { name, exact: true }).getByRole("button", { name: choice, exact: true }).click();
  }
  await next(page);
  await page.getByRole("button", { name: "気持ちは持っていない", exact: true }).click();
  await page.getByRole("button", { name: "下書きとして読んで、自分でたしかめる", exact: true }).click();
  await next(page);
  await finishReal(page, "下書きとして見ると確認した");

  await page.goto("stage-02.html");
  await next(page);
  await page.getByRole("button", { name: "練習の文を入れる", exact: true }).click();
  await page.getByRole("button", { name: "送信", exact: true }).click();
  await expect(page.getByText("おはようございます。今日も一日、よろしくお願いします。")).toBeVisible();
  await next(page);
  await page.getByRole("button", { name: "続きの文を入れる", exact: true }).click();
  await page.getByRole("button", { name: "送信", exact: true }).click();
  await expect(page.getByText("おはようございます。今日もよろしくお願いします。")).toBeVisible();
  await next(page);
  await page.getByRole("button", { name: "新しいチャットを作る", exact: true }).click();
  await expect(page.getByText("新しいチャットになりました。前の文は、この画面から消えました。")).toBeVisible();
  await next(page);
  await page.getByRole("button", { name: "話題が変わったら、新しいチャットを作る", exact: true }).click();
  await finishReal(page, "名前は入れないと確認した");

  await page.goto("stage-03.html");
  await next(page);
  await page.getByRole("button", { name: "あいまいな文を送る", exact: true }).click();
  await next(page);
  await page.getByRole("radio", { name: "日報の下書き", exact: true }).check();
  await page.getByRole("radio", { name: "職場の人", exact: true }).check();
  await page.getByRole("radio", { name: "箇条書き3つ", exact: true }).check();
  await page.getByRole("button", { name: "組み立てた文を送る", exact: true }).click();
  await expect(page.locator(".msg-body", { hasText: "袋づめ" })).toBeVisible();
  await next(page);
  await page.getByRole("button", { name: "違いを確認した", exact: true }).click();
  await next(page);
  await page.getByRole("button", { name: "職場の人向けに、日報を、箇条書き3つで書いて", exact: true }).click();
  await finishReal(page, "3つを入れて頼むと確認した");

  await page.goto("stage-04.html");
  await next(page);
  const sorts = [
    ["自分の名前", "入れない"],
    ["自分の住所", "入れない"],
    ["病気や障害の名前", "入れない"],
    ["ほかの利用者の名前", "入れない"],
    ["ログインのパスワード", "入れない"],
    ["日報を5行にしてください、という頼み", "入れてよい"]
  ];
  for (const [name, choice] of sorts) {
    await page.getByRole("group", { name, exact: true }).getByRole("button", { name: choice, exact: true }).click();
  }
  await next(page);
  await page.getByRole("radio", { name: "（名前）にする", exact: true }).check();
  await page.getByRole("radio", { name: "（住所）にする", exact: true }).check();
  await page.getByRole("radio", { name: "病名は書かない", exact: true }).check();
  await page.getByRole("radio", { name: "パスワードは書かない", exact: true }).check();
  await page.getByRole("radio", { name: "袋づめの文を残す", exact: true }).check();
  await page.getByRole("button", { name: "この文で確認する", exact: true }).click();
  await expect(page.getByText("個人の情報は入っていません")).toBeVisible();
  await next(page);
  await page.getByRole("button", { name: "名前も理由も入れない。書き方だけ聞く", exact: true }).click();
  await next(page);
  await finishReal(page, "個人の情報は入れないと確認した");

  await page.goto("./");
  for (const id of ["intro", "first-chat", "clear-request", "keep-private"]) {
    await expect(page.locator(`[data-stage-id="${id}"]`)).toHaveAttribute("data-cleared", "true");
    await expect(page.locator(`[data-stage-id="${id}"] [data-stamp]`)).toBeVisible();
  }
  await expect(page.locator("#progress-summary")).toHaveText("4個のうち、4個できています。");

  const saved = await page.evaluate((key) => localStorage.getItem(key), KEY);
  expect(saved).toBeTruthy();
  const data = JSON.parse(saved);
  expect(data.cleared.intro).toBeTruthy();
  expect(data.cleared["first-chat"]).toBeTruthy();
  expect(data.cleared["clear-request"]).toBeTruthy();
  expect(data.cleared["keep-private"]).toBeTruthy();

  await page.reload();
  await expect(page.locator('[data-stage-id="intro"]')).toHaveAttribute("data-cleared", "true");
  await expect(page.locator('[data-stage-id="first-chat"] [data-stamp]')).toBeVisible();
  const savedAgain = await page.evaluate((key) => localStorage.getItem(key), KEY);
  expect(savedAgain).toBeTruthy();
  await page.screenshot({ path: `${shots}/map-cleared.png`, fullPage: true });

  await page.getByRole("button", { name: "進捗をリセット" }).click();
  await page.getByRole("button", { name: "スタンプを消す" }).click();
  for (const id of ["intro", "first-chat", "clear-request", "keep-private"]) {
    await expect(page.locator(`[data-stage-id="${id}"]`)).toHaveAttribute("data-cleared", "false");
    await expect(page.locator(`[data-stage-id="${id}"] [data-stamp]`)).toBeHidden();
  }
  await expect(page.locator("#progress-summary")).toHaveText("4個のうち、0個できています。");
  const afterReset = await page.evaluate((key) => localStorage.getItem(key), KEY);
  expect(afterReset).toBeNull();
});

test("キーボードだけでステージ2を終えられる", async ({ page }) => {
  async function pressName(name) {
    const seen = [];
    for (let i = 0; i < 60; i += 1) {
      const current = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body || el === document.documentElement) return "";
        return (el.innerText || el.textContent || "").replace(/\s+/g, " ").trim();
      });
      seen.push(current);
      if (current === name) {
        await page.keyboard.press("Enter");
        return;
      }
      await page.keyboard.press("Tab");
    }
    throw new Error(`見つからない: ${name}\n${seen.join(" | ")}`);
  }

  await page.goto("stage-02.html");
  await expect(page.locator("[data-step-status]")).toContainText("ステップ 1 / 5");
  await pressName("次へ");
  await expect(page.locator("[data-step-status]")).toContainText("ステップ 2 / 5");
  await pressName("練習の文を入れる");
  await pressName("送信");
  await expect(page.getByText("おはようございます。今日も一日、よろしくお願いします。")).toBeVisible();
  await pressName("次へ");
  await expect(page.locator("[data-step-status]")).toContainText("ステップ 3 / 5");
  await pressName("続きの文を入れる");
  await pressName("送信");
  await pressName("次へ");
  await expect(page.locator("[data-step-status]")).toContainText("ステップ 4 / 5");
  await pressName("新しいチャットを作る");
  await expect(page.getByText("新しいチャットになりました")).toBeVisible();
  await pressName("次へ");
  await expect(page.locator("[data-step-status]")).toContainText("ステップ 5 / 5");
  await pressName("話題が変わったら、新しいチャットを作る");
  await expect(page.getByRole("heading", { name: "本物でやってみよう" })).toBeVisible();
  await pressName("名前は入れないと確認した");
  await pressName("スタンプを付ける");
  await expect(page.getByRole("heading", { name: "できました", exact: true })).toBeVisible();
  await pressName("マップへ戻る");
  await expect(page.getByRole("heading", { level: 1, name: /練習帖/ })).toBeVisible();
  await expect(page.locator('[data-stage-id="first-chat"]')).toHaveAttribute("data-cleared", "true");
  await expect(page.locator('[data-stage-id="intro"]')).toHaveAttribute("data-cleared", "false");
  const saved = await page.evaluate((key) => localStorage.getItem(key), KEY);
  expect(JSON.parse(saved).cleared["first-chat"]).toBeTruthy();
});
