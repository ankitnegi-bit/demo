import {
  Before,
  After,
  Status,
  setDefaultTimeout
} from "@cucumber/cucumber";

import { playwrightConfig } from "../config/playwright.config";
import { CustomWorld } from "./world";
import path from "path";
import fs from "fs";
import { mkdir, mkdtemp, readdir, rename, rmdir, unlink } from "fs/promises";

setDefaultTimeout(90000);

function artifactPath(
  kind: "screenshots" | "traces" | "videos",
  scenarioName: string,
  extension: string
): string {
  const safeName = scenarioName.replace(/[^a-zA-Z0-9._-]+/g, "_").slice(0, 100) || "scenario";
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  return path.join(
    playwrightConfig.artifactsDirectory,
    kind,
    `${timestamp}-${safeName}.${extension}`
  );
}

Before(async function (this: CustomWorld) {

  const authStatePath = path.join(
    process.cwd(),
    "environment_Setup",
    "auth-json-uat.json"
  );

  if (!fs.existsSync(authStatePath)) {
    throw new Error(
      "Authentication state missing. Run npm run auth:uat"
    );
  }

  this.browser = await playwrightConfig.browserType.launch(playwrightConfig.launchOptions);

  const temporaryVideoDirectory = path.join(
    playwrightConfig.artifactsDirectory,
    "videos",
    ".temporary"
  );
  await mkdir(temporaryVideoDirectory, { recursive: true });
  this.videoDirectory = await mkdtemp(
    path.join(temporaryVideoDirectory, "scenario-")
  );

  this.context = await this.browser.newContext({
    storageState: authStatePath,
    ...playwrightConfig.contextOptions,
    recordVideo: { dir: this.videoDirectory }
  });

  this.context.setDefaultTimeout(playwrightConfig.actionTimeoutMs);
  this.context.setDefaultNavigationTimeout(playwrightConfig.navigationTimeoutMs);

  if (playwrightConfig.traceMode !== "off") {
    await this.context.tracing.start({
      screenshots: true,
      snapshots: true,
      sources: true
    });
    this.traceStarted = true;
  }

  this.page = await this.context.newPage();

});

After(async function (this: CustomWorld, { pickle, result }) {
  const failed = result?.status === Status.FAILED;
  const video = this.page?.video();
  const shouldCaptureScreenshot =
    playwrightConfig.screenshotMode === "on" ||
    (playwrightConfig.screenshotMode === "only-on-failure" && failed);

  try {
    if (shouldCaptureScreenshot && this.page && !this.page.isClosed()) {
      const screenshotPath = artifactPath("screenshots", pickle.name, "png");
      await mkdir(path.dirname(screenshotPath), { recursive: true });
      const screenshot = await this.page.screenshot({
        path: screenshotPath,
        fullPage: playwrightConfig.screenshotFullPage
      });
      await this.attach(screenshot, "image/png");
    }
  } finally {
    try {
      if (this.traceStarted && this.context) {
        const keepTrace =
          playwrightConfig.traceMode === "on" ||
          (playwrightConfig.traceMode === "retain-on-failure" && failed);
        if (keepTrace) {
          const tracePath = artifactPath("traces", pickle.name, "zip");
          await mkdir(path.dirname(tracePath), { recursive: true });
          await this.context.tracing.stop({ path: tracePath });
        } else {
          await this.context.tracing.stop();
        }
        this.traceStarted = false;
      }
    } finally {
      try {
        await this.context?.close();
        if (this.videoDirectory) {
          if (video) {
            const temporaryVideoPath = await video.path();
            if (failed) {
              const videoPath = artifactPath("videos", pickle.name, "webm");
              await mkdir(path.dirname(videoPath), { recursive: true });
              await rename(temporaryVideoPath, videoPath);
            }
          }
          for (const fileName of await readdir(this.videoDirectory)) {
            await unlink(path.join(this.videoDirectory, fileName));
          }
        }
      } finally {
        try {
          if (this.videoDirectory && fs.existsSync(this.videoDirectory)) {
            await rmdir(this.videoDirectory);
            this.videoDirectory = undefined;
          }
        } finally {
          await this.browser?.close();
        }
      }
    }
  }
});