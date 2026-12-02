import { expect } from "@playwright/test";
import { Page } from "playwright";
import { employeeResidencePermitLocators as selectors } from "../../locators/employee_residence_permit.locators";

export class EmployeeServiceRequestPage {
  constructor(private readonly page: Page) {}

  async expectDisplayed(): Promise<void> {
    await expect(this.page).toHaveURL(selectors.serviceRequestPageUrl, {
      timeout: 60000
    });
  }

  async expectStatus(status: string): Promise<void> {
    await expect(
      selectors.activeServiceRequestStatus(this.page),
      `Active service request status should be "${status}"`
    ).toHaveText(status, { timeout: 30000 });
  }
}
