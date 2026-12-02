import path from "path";
import {
  BrowserContextOptions,
  BrowserType,
  LaunchOptions,
  chromium,
  firefox,
  webkit
} from "playwright";

type BrowserName = "chromium" | "firefox" | "webkit";
type TraceMode = "off" | "on" | "retain-on-failure";
type ScreenshotMode = "off" | "on" | "only-on-failure";

const browserTypes: Record<BrowserName, BrowserType> = {
  chromium,
  firefox,
  webkit
};

function readBoolean(name: string, defaultValue: boolean): boolean {
  const value = process.env[name]?.trim().toLowerCase();
  if (value === undefined || value === "") {
    return defaultValue;
  }
  if (value === "true" || value === "1") {
    return true;
  }
  if (value === "false" || value === "0") {
    return false;
  }
  throw new Error(`${name} must be true, false, 1, or 0.`);
}

function readChoice<T extends string>(
  name: string,
  defaultValue: T,
  choices: readonly T[]
): T {
  const value = process.env[name]?.trim();
  if (!value) {
    return defaultValue;
  }
  if (choices.includes(value as T)) {
    return value as T;
  }
  throw new Error(`${name} must be one of: ${choices.join(", ")}.`);
}

function readNonNegativeNumber(name: string, defaultValue: number): number {
  const value = process.env[name]?.trim();
  if (!value) {
    return defaultValue;
  }

  const parsedValue = Number(value);
  if (!Number.isFinite(parsedValue) || parsedValue < 0) {
    throw new Error(`${name} must be a non-negative number.`);
  }
  return parsedValue;
}

const isCI = readBoolean("CI", false);
const browserName = readChoice<BrowserName>(
  "PLAYWRIGHT_BROWSER",
  "chromium",
  ["chromium", "firefox", "webkit"]
);
const browserChannel = process.env.PLAYWRIGHT_BROWSER_CHANNEL?.trim();

if (browserChannel && browserName !== "chromium") {
  throw new Error("PLAYWRIGHT_BROWSER_CHANNEL can only be used with Chromium.");
}

const traceDefault: TraceMode = isCI ? "retain-on-failure" : "off";
const screenshotDefault: ScreenshotMode = isCI ? "only-on-failure" : "off";

const launchOptions: LaunchOptions = {
  headless: readBoolean("HEADLESS", process.env.PWDEBUG !== "1"),
  slowMo: readNonNegativeNumber("PLAYWRIGHT_SLOW_MO_MS", 0),
  ...(browserChannel ? { channel: browserChannel } : {})
};

const contextOptions: BrowserContextOptions = {
  ignoreHTTPSErrors: readBoolean("UAT_IGNORE_HTTPS_ERRORS", false)
};

export const playwrightConfig = {
  isCI,
  browserName,
  browserType: browserTypes[browserName],
  launchOptions,
  contextOptions,
  actionTimeoutMs: readNonNegativeNumber("PLAYWRIGHT_ACTION_TIMEOUT_MS", 30000),
  navigationTimeoutMs: readNonNegativeNumber("PLAYWRIGHT_NAVIGATION_TIMEOUT_MS", 60000),
  traceMode: readChoice<TraceMode>(
    "PLAYWRIGHT_TRACE",
    traceDefault,
    ["off", "on", "retain-on-failure"]
  ),
  screenshotMode: readChoice<ScreenshotMode>(
    "PLAYWRIGHT_SCREENSHOT",
    screenshotDefault,
    ["off", "on", "only-on-failure"]
  ),
  screenshotFullPage: readBoolean("PLAYWRIGHT_SCREENSHOT_FULL_PAGE", false),
  artifactsDirectory: path.resolve(
    process.env.PLAYWRIGHT_ARTIFACTS_DIR || "artifacts/playwright"
  )
};
