import { chromium } from "playwright";
import { readFile } from "fs/promises";
import path from "path";
import dotenv from "dotenv";
import readline from "readline/promises";
import { stdin, stdout } from "process";

dotenv.config();

interface AuthConfig {
  baseUrl: string;
  usernameSelector: string;
  passwordSelector: string;
  loginButtonSelector: string;
  authenticatedUrl: string;
}

export function parseLaunchUrl(): string | undefined {
  const args = process.argv.slice(2);

  const argValue = args.find((arg) => arg.startsWith("url="));
  if (argValue) {
    return argValue.split("=").slice(1).join("=");
  }

  const flagValue = args.find((arg) => arg.startsWith("--url="));
  if (flagValue) {
    return flagValue.split("=").slice(1).join("=");
  }

  return process.env.UAT_BASE_URL || process.env.URL || process.env.UAT_URL;
}

export async function authSetupUAT(): Promise<void> {
  const configPath = path.join(process.cwd(), "fixtures", "authDataUat.json");
  const authJsonPath = path.join(process.cwd(), "environment_Setup", "auth-json-uat.json");

  const config = JSON.parse(await readFile(configPath, "utf-8")) as AuthConfig;

  const username = process.env.UAT_USERNAME;
  const password = process.env.UAT_PASSWORD;
  const customUrl = parseLaunchUrl();

  if (!username || !password) {
    throw new Error("UAT credentials missing in .env");
  }

  const baseUrl = customUrl || config.baseUrl;

  if (customUrl) {
    console.log(`Using provided login URL: ${baseUrl}`);
  }

  const browserChannel = process.env.PLAYWRIGHT_BROWSER_CHANNEL;
  const browser = await chromium.launch({
    headless: false,
    ...(browserChannel ? { channel: browserChannel } : {})
  });

  try {
    const context = await browser.newContext({
      ignoreHTTPSErrors: process.env.UAT_IGNORE_HTTPS_ERRORS === "true"
    });
    const page = await context.newPage();

    await page.goto(baseUrl);

    await page.locator(config.usernameSelector).fill(username);
    await page.locator(config.passwordSelector).fill(password);
    await page.locator(config.loginButtonSelector).click();

    console.log("Login submitted. Complete MFA manually.");

    const rl = readline.createInterface({
      input: stdin,
      output: stdout
    });

    await rl.question("Complete MFA in browser and press ENTER here...");
    rl.close();

    const authenticatedUrl = new URL(config.authenticatedUrl);
    await page.waitForURL(
      (url) =>
        url.origin === authenticatedUrl.origin &&
        url.pathname === authenticatedUrl.pathname,
      { timeout: 60000 }
    );

    await context.storageState({
      path: authJsonPath,
      indexedDB: true
    });

    console.log("UAT authentication state saved successfully.");

    await context.close();
  } finally {
    await browser.close();
  }
}

if (require.main === module) {
  authSetupUAT().catch((error) => {
    console.error("UAT authentication failed:", error);
    process.exitCode = 1;
  });
}