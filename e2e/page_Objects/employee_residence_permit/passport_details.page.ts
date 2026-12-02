import { expect } from "@playwright/test";
import { Locator, Page } from "playwright";
import { employeeResidencePermitLocators as selectors } from "../../locators/employee_residence_permit.locators";
import {
  clickEmployeeNext,
  fillEmployeeDate,
  readEmployeeControlValue,
  selectEmployeeOption
} from "./helpers";
import type { EmployeeResidencePermitApplicationData } from "../../../support/employee_residence_permit_data";

export class EmployeePassportDetailsPage {
  constructor(private readonly page: Page) {}

  async fillMandatoryFields(
    fullName: string
  ): Promise<
    Omit<EmployeeResidencePermitApplicationData["passportDetails"], "nationality">
  > {
    await expect(selectors.passportNumberInput(this.page)).toBeVisible();
    await selectEmployeeOption(
      this.page,
      selectors.passportTypeCombobox(this.page),
      "Normal"
    );
    await this.fillText(selectors.placeOfIssueInput(this.page), "Mumbai");
    await fillEmployeeDate(
      selectors.passportIssueDateInput(this.page),
      "01/01/2022",
      "Passport Issue Date"
    );
    await fillEmployeeDate(
      selectors.passportExpiryDateInput(this.page),
      "01/01/2032",
      "Passport Expiry Date"
    );
    await this.fillText(
      selectors.passportFullNameEnglishInput(this.page),
      fullName
    );
    await selectEmployeeOption(
      this.page,
      selectors.genderCombobox(this.page),
      "Male"
    );
    await fillEmployeeDate(
      selectors.dateOfBirthInput(this.page),
      "15/05/2003",
      "Date of Birth"
    );
    await selectEmployeeOption(
      this.page,
      selectors.countryOfBirthCombobox(this.page),
      "India"
    );
    await this.fillText(selectors.placeOfBirthInput(this.page), "Mumbai");

    const details: Omit<
      EmployeeResidencePermitApplicationData["passportDetails"],
      "nationality"
    > = {
      passportNumber: await selectors
        .passportNumberInput(this.page)
        .inputValue(),
      passportType: await readEmployeeControlValue(
        selectors.passportTypeCombobox(this.page)
      ),
      placeOfIssue: await selectors.placeOfIssueInput(this.page).inputValue(),
      passportIssueDate: await selectors
        .passportIssueDateInput(this.page)
        .inputValue(),
      passportExpiryDate: await selectors
        .passportExpiryDateInput(this.page)
        .inputValue(),
      fullNameAsPerPassport: await selectors
        .passportFullNameEnglishInput(this.page)
        .inputValue(),
      gender: await readEmployeeControlValue(
        selectors.genderCombobox(this.page)
      ),
      dateOfBirth: await selectors.dateOfBirthInput(this.page).inputValue(),
      countryOfBirth: await readEmployeeControlValue(
        selectors.countryOfBirthCombobox(this.page)
      ),
      placeOfBirth: await selectors.placeOfBirthInput(this.page).inputValue()
    };

    await clickEmployeeNext(this.page);
    await expect(selectors.employeeEmailIdInput(this.page)).toBeVisible({
      timeout: 30000
    });
    return details;
  }

  private async fillText(field: Locator, value: string): Promise<void> {
    await expect(field).toBeVisible();
    await field.fill(value);
    await expect(field).toHaveValue(value);
  }

}
