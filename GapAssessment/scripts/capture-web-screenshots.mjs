import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";
import process from "node:process";
import { chromium } from "playwright";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const APP_DIR = path.resolve(__dirname, "..");
const REPO_ROOT = path.resolve(APP_DIR, "..");
const OUTPUT_ROOT = path.join(REPO_ROOT, "public", "screenshots", "android", "phone");

const PORT = Number(process.env.PLAYWRIGHT_CAPTURE_PORT || "4100");
const BASE_URL = `http://localhost:${PORT}`;
const VIEWPORT = { width: 430, height: 932 };
const DEVICE_SCALE_FACTOR = 3;

const LOCALE_KEY = "user_locale_preference_v1";
const ONBOARDING_KEY = "onboarding_seen_v1";

const LOCALES = ["en", "pt-BR"];

function log(message) {
  process.stdout.write(`${message}\n`);
}

async function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForHttpReady(url, timeoutMs = 120000) {
  const startedAt = Date.now();
  let lastError = null;

  while (Date.now() - startedAt < timeoutMs) {
    try {
      const response = await fetch(url, {
        headers: {
          "cache-control": "no-cache",
        },
      });

      if (response.ok) {
        return;
      }

      lastError = new Error(`HTTP ${response.status}`);
    } catch (error) {
      lastError = error;
    }

    await wait(1000);
  }

  throw new Error(`Timed out waiting for ${url}: ${lastError instanceof Error ? lastError.message : String(lastError)}`);
}

function startExpoWebServer() {
  const command =
    process.platform === "win32"
      ? {
          file: "cmd.exe",
          args: ["/d", "/s", "/c", `npm run web -- --port ${PORT}`],
        }
      : {
          file: "npm",
          args: ["run", "web", "--", "--port", String(PORT)],
        };

  const child = spawn(command.file, command.args, {
    cwd: APP_DIR,
    env: {
      ...process.env,
      BROWSER: "none",
      CI: "1",
      EXPO_NO_TELEMETRY: "1",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });

  child.stdout.on("data", (chunk) => {
    process.stdout.write(`[expo] ${chunk}`);
  });

  child.stderr.on("data", (chunk) => {
    process.stderr.write(`[expo] ${chunk}`);
  });

  return child;
}

async function stopProcessTree(child) {
  if (!child || child.killed || child.exitCode !== null) {
    return;
  }

  if (process.platform === "win32") {
    await new Promise((resolve) => {
      const killer = spawn("taskkill", ["/pid", String(child.pid), "/t", "/f"], {
        stdio: "ignore",
      });
      killer.on("exit", () => resolve());
      killer.on("error", () => resolve());
    });
    return;
  }

  child.kill("SIGTERM");
}

async function ensureOutputDirs() {
  await Promise.all(
    LOCALES.map((locale) =>
      mkdir(path.join(OUTPUT_ROOT, locale), { recursive: true })
    )
  );
}

async function launchBrowser() {
  try {
    return await chromium.launch({
      channel: "msedge",
      headless: true,
    });
  } catch (error) {
    log("Falling back to Playwright Chromium.");
    return chromium.launch({
      headless: true,
    });
  }
}

async function newContext(
  browser,
  locale,
  { useSavedLocale = false, seedOnboardingSeen = true } = {}
) {
  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: DEVICE_SCALE_FACTOR,
    hasTouch: true,
    isMobile: true,
    colorScheme: "light",
  });

  await context.addInitScript(
    ({ localeKey, onboardingKey, localeValue, useSavedLocaleValue, seedOnboardingSeenValue }) => {
      try {
        window.localStorage.clear();
        if (seedOnboardingSeenValue) {
          window.localStorage.setItem(onboardingKey, "true");
        }
        if (useSavedLocaleValue) {
          window.localStorage.setItem(localeKey, localeValue);
        }
      } catch (error) {
        console.error("Failed to seed localStorage for capture:", error);
      }
    },
    {
      localeKey: LOCALE_KEY,
      onboardingKey: ONBOARDING_KEY,
      localeValue: locale,
      useSavedLocaleValue: useSavedLocale,
      seedOnboardingSeenValue: seedOnboardingSeen,
    }
  );

  const page = await context.newPage();
  await page.emulateMedia({ reducedMotion: "reduce" });
  return { context, page };
}

function localeHomePath(locale) {
  return locale === "en" ? "/en" : "/pt-BR";
}

function outputPath(locale, filename) {
  return path.join(OUTPUT_ROOT, locale, filename);
}

async function screenshotViewport(page, locale, filename) {
  await page.screenshot({
    path: outputPath(locale, filename),
  });
}

async function screenshotTestId(page, testId, locale, filename) {
  await page.getByTestId(testId).screenshot({
    path: outputPath(locale, filename),
  });
}

async function gotoHome(page, locale) {
  await page.goto(`${BASE_URL}${localeHomePath(locale)}`, {
    waitUntil: "domcontentloaded",
  });
  await page.getByTestId("home-card-curriculo").waitFor();
}

async function captureHome(page, locale) {
  await gotoHome(page, locale);
  await screenshotViewport(page, locale, "01-home.png");
}

async function captureDeckCard(page, locale, deckId, filename) {
  await gotoHome(page, locale);
  await page.getByTestId(`home-card-${deckId}`).click();
  await page.getByTestId("card-response-confirm").waitFor();
  await screenshotViewport(page, locale, filename);
}

async function answerDeckWithNeedsWork(page, totalCards) {
  for (let index = 0; index < totalCards; index += 1) {
    await page.getByTestId("card-response-needs-work").waitFor();
    await page.getByTestId("card-response-needs-work").click();

    if (index < totalCards - 1) {
      await page.getByTestId("card-response-needs-work").waitFor();
    }
  }
}

async function captureReviewSummary(page, locale) {
  await gotoHome(page, locale);
  await page.getByTestId("home-card-portfolio").click();
  await page.getByTestId("card-response-needs-work").waitFor();
  await answerDeckWithNeedsWork(page, 10);
  await page.getByTestId("review-summary-title").waitFor();
  await screenshotViewport(page, locale, "05-review-summary.png");
}

async function captureOnboardingTrust(browser, locale) {
  const { context, page } = await newContext(browser, locale, {
    seedOnboardingSeen: false,
  });
  try {
    await page.goto(`${BASE_URL}${localeHomePath(locale)}`, {
      waitUntil: "domcontentloaded",
    });
    await page.getByTestId("onboarding-step-title").waitFor();
    await screenshotViewport(page, locale, "07-offline.png");
  } finally {
    await context.close();
  }
}

async function captureEntryRitualPreview(
  browser,
  locale,
  state,
  filename,
  readyTestId,
  screenshotTestIdValue = readyTestId
) {
  const { context, page } = await newContext(browser, locale, { useSavedLocale: true });
  try {
    await page.goto(`${BASE_URL}/dev/entry-ritual/${state}`, {
      waitUntil: "domcontentloaded",
    });
    await page.getByTestId(readyTestId).waitFor();
    await screenshotTestId(page, screenshotTestIdValue, locale, filename);
  } finally {
    await context.close();
  }
}

async function captureLocale(browser, locale) {
  log(`Capturing locale ${locale}...`);
  const { context, page } = await newContext(browser, locale);

  try {
    await captureHome(page, locale);
    await captureDeckCard(page, locale, "curriculo", "02-curriculo.png");
    await captureDeckCard(page, locale, "portfolio", "03-portfolio.png");
    await captureDeckCard(page, locale, "curriculo", "04-card-flow.png");
    await captureReviewSummary(page, locale);
  } finally {
    await context.close();
  }

  await captureEntryRitualPreview(
    browser,
    locale,
    "focus",
    "06-entry-ritual.png",
    "entry-ritual-focus-surface",
    "entry-ritual-screen"
  );

  await captureOnboardingTrust(browser, locale);
}

async function main() {
  await ensureOutputDirs();

  const server = startExpoWebServer();

  try {
    await waitForHttpReady(BASE_URL);
    const browser = await launchBrowser();

    try {
      for (const locale of LOCALES) {
        await captureLocale(browser, locale);
      }
    } finally {
      await browser.close();
    }

    log("Playwright web captures completed.");
  } finally {
    await stopProcessTree(server);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
