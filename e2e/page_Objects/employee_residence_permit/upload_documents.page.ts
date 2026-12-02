import { readdir } from "node:fs/promises";
import path from "node:path";
import { expect } from "@playwright/test";
import { Locator, Page } from "playwright";
import { employeeResidencePermitLocators as selectors } from "../../locators/employee_residence_permit.locators";
import { waitForEmployeePortalSpinnerToHide } from "./helpers";

const documentFields = [
  {
    name: "National ID Card",
    fileNameMatches: ["national id card"]
  },
  {
    name: "Company Establishment Card",
    fileNameMatches: ["company establishment card"]
  },
  {
    name: "Applicant's Passport",
    fileNameMatches: ["applicant passport"]
  },
  {
    name: "Passport External Cover Page",
    fileNameMatches: ["passport external cover"]
  },
  {
    name: "Applicant Latest Color Passport Photo (For Emirates ID Issuance)",
    fileNameMatches: ["photo emirates id"]
  },
  {
    name: "Applicant Latest Color Passport Photo (For Visa Issuance)",
    fileNameMatches: ["photo visa"]
  },
  {
    name: "Signed Offer Letter",
    fileNameMatches: ["signed offer letter"]
  }
];

interface UploadResult {
  uploaded: string[];
  skipped: Array<{ field: string; reason: string }>;
}

export class EmployeeUploadDocumentsPage {
  constructor(private readonly page: Page) {}

  async expectDisplayed(): Promise<void> {
    await expect(this.page).toHaveURL(selectors.uploadDocumentsPageUrl);
    await expect(
      selectors.uploadDocumentRows(this.page).first(),
      "Upload Documents rows should appear after page data loads"
    ).toBeVisible({ timeout: 60000 });
    await waitForEmployeePortalSpinnerToHide(this.page);
  }

  async uploadAvailableDocuments(): Promise<UploadResult> {
    await this.expectDisplayed();
    const attachmentDirectory = path.resolve(
      process.cwd(),
      "test-data",
      "Attachment"
    );
    const files = await this.readFilesRecursively(attachmentDirectory);
    const uploaded: string[] = [];
    const skipped: UploadResult["skipped"] = [];

    for (const field of documentFields) {
      const fileNameMatches = field.fileNameMatches.map((name) =>
        this.normalizeName(name)
      );
      const matchingFiles = files.filter((candidate) =>
        fileNameMatches.some((name) =>
          this.normalizeName(path.basename(candidate)).includes(name)
        )
      );
      const file =
        matchingFiles.find((candidate) =>
          fileNameMatches.includes(
            this.normalizeName(path.parse(candidate).name)
          )
        ) ?? matchingFiles[0];
      if (!file) {
        const reason = files.length
          ? "no matching file in test-data/attachment"
          : "test-data/attachment contains no files";
        skipped.push({ field: field.name, reason });
        continue;
      }

      const uploadField = await this.uploadContainer(field.name);
      if (!uploadField.container) {
        skipped.push({
          field: field.name,
          reason: uploadField.reason
        });
        continue;
      }

      const container = uploadField.container;
      const fileInput = selectors.fileInputInContainer(container);
      await fileInput.setInputFiles(file);
      const fileName = path.basename(file);
      const uploadDialog = selectors.uploadFilesDialog(this.page);
      await expect(
        uploadDialog,
        `${field.name} upload dialog should open after selecting "${fileName}"`
      ).toBeVisible({ timeout: 30000 });
      await expect(
        uploadDialog.getByText(fileName, { exact: true }),
        `${field.name} upload dialog should show "${fileName}"`
      ).toBeVisible({ timeout: 30000 });
      const doneButton = selectors.uploadFilesDialogDoneButton(uploadDialog);
      await expect(
        doneButton,
        `${field.name} upload dialog Done button should be enabled`
      ).toBeEnabled({ timeout: 60000 });
      await doneButton.click();
      await expect(
        uploadDialog,
        `${field.name} upload dialog should close after confirming the file`
      ).toBeHidden();
      await waitForEmployeePortalSpinnerToHide(this.page);
      uploaded.push(field.name);
    }

    return { uploaded, skipped };
  }

  async saveAndProceed(): Promise<void> {
    const button = selectors.saveAndNextButton(this.page);
    await expect(
      button,
      "SAVE & NEXT button should be visible on Upload Documents"
    ).toBeVisible();
    await expect(button).toBeEnabled();
    await button.click();
    await expect(this.page).toHaveURL(selectors.paymentAndSubmissionPageUrl, {
      timeout: 60000
    });
  }

  private async uploadContainer(
    field: string
  ): Promise<{ container?: Locator; reason: string }> {
    const containers = this.page
      .locator("div.doc-wrapper")
      .filter({ hasText: field });
    let visibleRowFound = false;
    for (const container of await containers.all()) {
      if (!(await container.isVisible())) {
        continue;
      }
      visibleRowFound = true;
      if (await selectors.fileInputInContainer(container).count()) {
        return { container, reason: "" };
      }
    }
    return {
      reason: visibleRowFound
        ? "visible document row found, but no input[type=file] was reachable inside it"
        : "no visible document row matched the field label"
    };
  }

  private async readFilesRecursively(directory: string): Promise<string[]> {
    let entries;
    try {
      entries = await readdir(directory, { withFileTypes: true });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") {
        return [];
      }
      throw error;
    }

    const files: string[] = [];
    for (const entry of entries) {
      const entryPath = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        files.push(...(await this.readFilesRecursively(entryPath)));
      } else if (entry.isFile()) {
        files.push(entryPath);
      }
    }
    return files.sort();
  }

  private normalizeName(value: string): string {
    return value.toLowerCase().replace(/[^a-z0-9]/g, "");
  }
}
