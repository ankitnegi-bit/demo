import { expect } from "@playwright/test";
import { Page } from "playwright";
import { employeeResidencePermitLocators as selectors } from "../../locators/employee_residence_permit.locators";
import { selectRandomEmployeeOption } from "./helpers";

export class EmployeeApplicantIdentificationPage {
  constructor(private readonly page: Page) {}

  async verifySearchFormIsDisplayed(): Promise<void> {
    await expect(selectors.employeeDetailsHeading(this.page)).toBeVisible();
    await expect(selectors.passportDataText(this.page)).toBeVisible();
    await expect(selectors.passportNumberInput(this.page)).toBeVisible();
    await expect(selectors.nationalityCombobox(this.page)).toBeVisible();
    await expect(selectors.searchButton(this.page)).toBeVisible();
  }

  async identifyNewApplicant(passportNumber: string): Promise<string> {
    await this.verifySearchFormIsDisplayed();
    await selectors.passportNumberInput(this.page).fill(passportNumber);
    const nationality = await selectRandomEmployeeOption(
      this.page,
      selectors.nationalityCombobox(this.page),
      "Nationality"
    );

    const searchButton = selectors.searchButton(this.page);
    await expect(searchButton).toBeEnabled();
    await searchButton.click();

    await expect(selectors.noRecordMessage(this.page)).toBeVisible({
      timeout: 30000
    });
    await expect(selectors.personalDetailsTab(this.page)).toBeVisible();
    await expect(selectors.firstNameEnglishInput(this.page)).toBeVisible({
      timeout: 30000
    });
    return nationality;
  }
}
