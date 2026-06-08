import { DEFAULT_LOCALE } from "./locale";
import { DEFAULT_THEME_ID, PROJECT_SCHEMA_VERSION } from "./constants";
import type { Device, ProjectState, Slide } from "./types";

let _id = 0;
export const nid = () => `s_${Date.now().toString(36)}_${(_id++).toString(36)}`;

const t = (en: string, ptBr: string) => ({
  en,
  "pt-BR": ptBr,
});

function magiAndroidSlides(): Slide[] {
  return [
    {
      id: "magi-android-01",
      layout: "hero",
      label: t("DIAGNOSTIC DECKS", "DECKS DIAGNOSTICOS"),
      headline: t(
        "Find what to fix\nbefore your next application.",
        "Descubra o que ajustar\nantes da sua pr\u00f3xima candidatura."
      ),
      screenshot: "/screenshots/android/phone/{locale}/01-home.png",
    },
    {
      id: "magi-android-02",
      layout: "two-devices",
      label: t("THREE MATERIALS", "TR\u00caS MATERIAIS"),
      headline: t(
        "Review resume, portfolio,\nand LinkedIn in one app.",
        "Revise curr\u00edculo, portf\u00f3lio\ne LinkedIn em um s\u00f3 app."
      ),
      screenshot: "/screenshots/android/phone/{locale}/02-curriculo.png",
      screenshotSecondary: "/screenshots/android/phone/{locale}/03-portfolio.png",
    },
    {
      id: "magi-android-03",
      layout: "device-bottom",
      label: t("10 TO 15 MIN", "10 A 15 MIN"),
      headline: t(
        "Answer direct prompts.\nFinish in 10 to 15 minutes.",
        "Responda perguntas diretas.\nTermine em 10 a 15 minutos."
      ),
      screenshot: "/screenshots/android/phone/{locale}/04-card-flow.png",
    },
    {
      id: "magi-android-04",
      layout: "device-top",
      label: t("REVIEW SUMMARY", "REVIEW SUMMARY"),
      headline: t(
        "See only the points\nflagged for improvement.",
        "Veja apenas os pontos\nsinalizados para melhoria."
      ),
      screenshot: "/screenshots/android/phone/{locale}/05-review-summary.png",
      inverted: true,
    },
    {
      id: "magi-android-05",
      layout: "device-bottom",
      label: t("ENTRY RITUAL", "ENTRY RITUAL"),
      headline: t(
        "Turn flagged cards\ninto one clear next focus.",
        "Transforme cards sinalizados\nem um pr\u00f3ximo foco claro."
      ),
      screenshot: "/screenshots/android/phone/{locale}/06-entry-ritual.png",
    },
    {
      id: "magi-android-06",
      layout: "device-top",
      label: t("PRIVATE BY DEFAULT", "PRIVADO POR PADR\u00c3O"),
      headline: t(
        "Progress stays on this device.\nWorks offline when you need it.",
        "Seu progresso fica neste dispositivo.\nFunciona offline quando voc\u00ea precisar."
      ),
      screenshot: "/screenshots/android/phone/{locale}/07-offline.png",
    },
  ];
}

export const DEFAULT_PROJECT: ProjectState = {
  schemaVersion: PROJECT_SCHEMA_VERSION,
  appName: "MAGI Decks",
  themeId: DEFAULT_THEME_ID,
  connectedCanvas: true,
  locales: [DEFAULT_LOCALE, "pt-BR"],
  locale: DEFAULT_LOCALE,
  device: "android",
  orientation: "portrait",
  appIcon: "",
  slidesByDevice: {
    iphone: [],
    android: magiAndroidSlides(),
    ipad: [],
    "android-7": [],
    "android-10": [],
    "feature-graphic": [],
  },
};

export function newSlide(layout: Slide["layout"] = "device-bottom"): Slide {
  return {
    id: nid(),
    layout,
    label: t("NEW", "NOVO"),
    headline: t("Edit this\nheadline.", "Edite esta\nheadline."),
    screenshot: "",
  };
}

export function detectPlatform(device: Device): "ios" | "android" {
  return device === "iphone" || device === "ipad" ? "ios" : "android";
}
