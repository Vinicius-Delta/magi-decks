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

const DEFAULT_PORT = Number(process.env.PLAYWRIGHT_CAPTURE_PORT || "4100");
let capturePort = DEFAULT_PORT;
let captureBaseUrl = `http://localhost:${DEFAULT_PORT}`;
const VIEWPORT = { width: 430, height: 932 };
const DEVICE_SCALE_FACTOR = 3;

const LOCALE_KEY = "user_locale_preference_v1";
const ONBOARDING_KEY = "onboarding_seen_v1";

const LOCALES = ["en", "pt-BR"];

const ONBOARDING_STEP_TITLE_MATCHERS = {
  en: [
    /weakens your application/i,
    /reviewing your own application/i,
    /clear list of what to fix/i,
  ],
  "pt-BR": [
    /enfraquece sua candidatura/i,
    /avaliando sua própria candidatura/i,
    /lista clara do que corrigir/i,
  ],
};

const ONBOARDING_SCREENSHOTS = [
  "07-offline.png",
  "08-onboarding-step-2.png",
  "09-onboarding-step-3.png",
];

const FOCUS_LENS_CAPTURES = [
  { state: "loading", readyTestId: "focus-lens-screen", filename: "10-focus-lens-loading.png" },
  { state: "error", readyTestId: "focus-lens-state-error", filename: "11-focus-lens-error.png" },
  { state: "locked", readyTestId: "focus-lens-state-locked", filename: "12-focus-lens-locked.png" },
  { state: "pre-reveal", readyTestId: "focus-lens-pre-reveal", filename: "13-focus-lens-pre-reveal.png" },
  { state: "focus", readyTestId: "focus-lens-focus-surface", alsoWaitTestId: "focus-lens-daily-lock-countdown", filename: "06-focus-lens.png" },
  { state: "completion", readyTestId: "focus-lens-state-completion", filename: "14-focus-lens-completion.png" },
  { state: "no-focus", readyTestId: "focus-lens-state-no-focus", filename: "15-focus-lens-no-focus.png" },
];

const FOCUS_LENS_FOCUS_COMPLETED_CAPTURES = FOCUS_LENS_CAPTURES.filter((capture) =>
  capture.state === "focus" || capture.state === "completion"
);

const PORTFOLIO_CARD_COUNT = 10;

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
          args: ["/d", "/s", "/c", `npm run web -- --port ${capturePort}`],
        }
      : {
          file: "npm",
          args: ["run", "web", "--", "--port", String(capturePort)],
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
  await page.goto(`${captureBaseUrl}${localeHomePath(locale)}`, {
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

async function answerDeckResponses(page, totalCards, responseTestId) {
  for (let index = 0; index < totalCards; index += 1) {
    await page.getByTestId(responseTestId).waitFor();
    await page.getByTestId(responseTestId).click();

    if (index < totalCards - 1) {
      await page.getByTestId(responseTestId).waitFor();
    }
  }
}

async function answerDeckWithNeedsWork(page, totalCards) {
  await answerDeckResponses(page, totalCards, "card-response-needs-work");
}

async function navigateToPortfolioReview(page, locale, responseTestId) {
  await gotoHome(page, locale);
  await page.getByTestId("home-card-portfolio").click();
  await page.getByTestId(responseTestId).waitFor();
  await answerDeckResponses(page, PORTFOLIO_CARD_COUNT, responseTestId);
}

async function captureReviewSummary(page, locale) {
  await navigateToPortfolioReview(page, locale, "card-response-needs-work");
  await page.getByTestId("review-summary-title").waitFor();
  await screenshotViewport(page, locale, "05-review-summary.png");
}

async function captureReviewCelebration(page, locale) {
  await navigateToPortfolioReview(page, locale, "card-response-confirm");
  await page.getByTestId("review-clear-state").waitFor({ timeout: 15000 });
  await page.getByTestId("review-retake-action").waitFor({ timeout: 15000 });
  await page.waitForTimeout(400);
  await screenshotViewport(page, locale, "16-review-celebration.png");
}

async function captureReviewRetakeConfirm(page, locale) {
  await navigateToPortfolioReview(page, locale, "card-response-needs-work");
  await page.getByTestId("review-summary-title").waitFor({ timeout: 15000 });
  await page.getByTestId("review-retake-action").waitFor({ timeout: 15000 });
  await page.getByTestId("review-retake-action").click();
  await page.getByTestId("review-retake-confirm-action").waitFor({ timeout: 15000 });
  await page.waitForTimeout(400);
  await screenshotViewport(page, locale, "17-review-retake-confirm.png");
}

async function waitForOnboardingStepTitle(page, locale, stepIndex) {
  const matcher = ONBOARDING_STEP_TITLE_MATCHERS[locale][stepIndex];
  await page.getByTestId("onboarding-step-title").filter({ hasText: matcher }).waitFor({
    timeout: 15000,
  });
  await page.waitForTimeout(400);
}

async function captureOnboardingSteps(browser, locale) {
  const { context, page } = await newContext(browser, locale, {
    seedOnboardingSeen: false,
  });
  try {
    await page.goto(`${captureBaseUrl}${localeHomePath(locale)}`, {
      waitUntil: "domcontentloaded",
    });

    for (let stepIndex = 0; stepIndex < ONBOARDING_SCREENSHOTS.length; stepIndex += 1) {
      await waitForOnboardingStepTitle(page, locale, stepIndex);
      await screenshotViewport(page, locale, ONBOARDING_SCREENSHOTS[stepIndex]);

      if (stepIndex < ONBOARDING_SCREENSHOTS.length - 1) {
        await page.getByTestId("onboarding-primary-action").click();
        await waitForOnboardingStepTitle(page, locale, stepIndex + 1);
      }
    }
  } finally {
    await context.close();
  }
}

async function captureAllFocusLensStates(browser, locale, captures = FOCUS_LENS_CAPTURES) {
  const { context, page } = await newContext(browser, locale, { useSavedLocale: true });
  try {
    for (const capture of captures) {
      await page.goto(`${captureBaseUrl}/dev/focus-lens/${capture.state}`, {
        waitUntil: "domcontentloaded",
      });
      await page.getByTestId(capture.readyTestId).waitFor({ timeout: 15000 });
      if (capture.alsoWaitTestId) {
        await page.getByTestId(capture.alsoWaitTestId).waitFor({ timeout: 15000 });
      }
      await page.waitForTimeout(500);
      await screenshotTestId(page, "focus-lens-screen", locale, capture.filename);
    }
  } finally {
    await context.close();
  }
}

async function captureReviewScreens(browser, locale) {
  log(`Capturing review screens for ${locale}...`);

  {
    const { context, page } = await newContext(browser, locale);
    try {
      await captureReviewCelebration(page, locale);
    } finally {
      await context.close();
    }
  }

  {
    const { context, page } = await newContext(browser, locale);
    try {
      await captureReviewRetakeConfirm(page, locale);
    } finally {
      await context.close();
    }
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
    await captureDeckCard(page, locale, "linkedin", "18-linkedin.png");
    await captureReviewSummary(page, locale);
  } finally {
    await context.close();
  }

  await captureReviewScreens(browser, locale);
  await captureAllFocusLensStates(browser, locale);
  await captureOnboardingSteps(browser, locale);
}

async function captureOnboardingOnly(browser) {
  for (const locale of LOCALES) {
    log(`Capturing onboarding for ${locale}...`);
    await captureOnboardingSteps(browser, locale);
  }
}

async function captureFocusLensOnly(browser, captures = FOCUS_LENS_CAPTURES) {
  for (const locale of LOCALES) {
    log(`Capturing Focus Lens states for ${locale}...`);
    await captureAllFocusLensStates(browser, locale, captures);
  }
}

async function captureReviewOnly(browser) {
  for (const locale of LOCALES) {
    await captureReviewScreens(browser, locale);
  }
}

async function captureLinkedInOnly(browser) {
  for (const locale of LOCALES) {
    log(`Capturing LinkedIn first card for ${locale}...`);
    const { context, page } = await newContext(browser, locale);
    try {
      await captureDeckCard(page, locale, "linkedin", "18-linkedin.png");
    } finally {
      await context.close();
    }
  }
}

async function main() {
  await ensureOutputDirs();

  const args = new Set(process.argv.slice(2));
  const onboardingOnly =
    process.env.PLAYWRIGHT_ONBOARDING_ONLY === "1" || args.has("--onboarding-only");
  const focusLensOnly =
    process.env.PLAYWRIGHT_FOCUS_LENS_ONLY === "1" || args.has("--focus-lens-only");
  const focusLensFocusCompletedOnly =
    process.env.PLAYWRIGHT_FOCUS_LENS_FOCUS_COMPLETED_ONLY === "1"
    || args.has("--focus-lens-focus-completed-only");
  const reviewOnly =
    process.env.PLAYWRIGHT_REVIEW_ONLY === "1" || args.has("--review-only");
  const linkedinOnly =
    process.env.PLAYWRIGHT_LINKEDIN_ONLY === "1" || args.has("--linkedin-only");
  const skipServer =
    process.env.PLAYWRIGHT_SKIP_SERVER === "1" || args.has("--skip-server");
  const portArg = process.argv.find((arg) => arg.startsWith("--port="));
  if (portArg) {
    const port = Number(portArg.split("=")[1]);
    if (!Number.isNaN(port)) {
      capturePort = port;
      captureBaseUrl = `http://localhost:${capturePort}`;
    }
  }

  const server = skipServer ? null : startExpoWebServer();

  try {
    await waitForHttpReady(captureBaseUrl);
    const browser = await launchBrowser();

    try {
      if (onboardingOnly) {
        await captureOnboardingOnly(browser);
      } else if (focusLensFocusCompletedOnly) {
        await captureFocusLensOnly(browser, FOCUS_LENS_FOCUS_COMPLETED_CAPTURES);
      } else if (focusLensOnly) {
        await captureFocusLensOnly(browser);
      } else if (reviewOnly) {
        await captureReviewOnly(browser);
      } else if (linkedinOnly) {
        await captureLinkedInOnly(browser);
      } else {
        for (const locale of LOCALES) {
          await captureLocale(browser, locale);
        }
      }
    } finally {
      await browser.close();
    }

    log(
      onboardingOnly
        ? "Playwright onboarding captures completed."
        : focusLensFocusCompletedOnly
          ? "Playwright Focus Lens focus/completion captures completed."
          : focusLensOnly
            ? "Playwright Focus Lens captures completed."
          : reviewOnly
            ? "Playwright review captures completed."
            : linkedinOnly
              ? "Playwright LinkedIn captures completed."
              : "Playwright web captures completed."
    );
  } finally {
    if (server) {
      await stopProcessTree(server);
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
