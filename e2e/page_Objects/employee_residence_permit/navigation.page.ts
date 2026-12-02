import { expect } from "@playwright/test";
import { BrowserContext, Locator, Page } from "playwright";
import { employeeServicesLocators } from "../../locators/employee_services.locators";
import { employeeResidencePermitLocators as selectors } from "../../locators/employee_residence_permit.locators";

export class EmployeeResidencePermitNavigationPage {
  constructor(private readonly page: Page) {}

  async openForm(context: BrowserContext): Promise<Page> {
    await this.page.goto(employeeServicesLocators.employeeServicesURL, {
      waitUntil: "domcontentloaded"
    });
    await expect(this.page).toHaveURL(
      employeeServicesLocators.employeeServicesPath
    );

    const permitGroup = await this.findVisibleText(
      employeeServicesLocators.employeeResidencePermits,
      this.page
    );
    await permitGroup.click();

    const applyLink = await this.findVisibleText(
      employeeServicesLocators.applyForNewEmployeeResidencePermit,
      this.page
    );
    const newPagePromise = context.waitForEvent("page", { timeout: 30000 });
    await applyLink.click();
    const formPage = await newPagePromise;

    await expect(formPage).toHaveURL(/servicesuat\.dmcc\.ae\/s\/sr-creation/, {
      timeout: 30000
    });
    await expect(
      selectors.employeeDetailsHeading(formPage)
    ).toBeVisible({ timeout: 30000 });
    return formPage;
  }

  private async findVisibleText(
    text: string | RegExp,
    page: Page
  ): Promise<Locator> {
    const candidates = page.frames().map((frame) =>
      frame.getByText(text, { exact: typeof text === "string" }).first()
    );
    try {
      return await Promise.any(
        candidates.map(async (candidate) => {
          await expect(candidate).toBeVisible({ timeout: 30000 });
          return candidate;
        })
      );
    } catch (error) {
      if (error instanceof AggregateError) {
        throw new Error(`Could not find visible portal text: ${String(text)}.`, {
          cause: error
        });
      }
      throw error;
    }
  }
}
