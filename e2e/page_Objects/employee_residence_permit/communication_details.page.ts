import { expect } from "@playwright/test";
import { Page } from "playwright";
import { employeeResidencePermitLocators as selectors } from "../../locators/employee_residence_permit.locators";
import {
  clickEmployeeNext,
  readEmployeeControlValue,
  selectEmployeeOption
} from "./helpers";
import type { EmployeeResidencePermitApplicationData } from "../../../support/employee_residence_permit_data";

export class EmployeeCommunicationDetailsPage {
  constructor(private readonly page: Page) {}

  async fillMandatoryFields(
    email: string
  ): Promise<EmployeeResidencePermitApplicationData["communicationDetails"]> {
    await expect(selectors.employeeEmailIdInput(this.page)).toBeVisible();
    await this.fillText(selectors.employeeEmailIdInput(this.page), email);
    await this.fillText(
      selectors.employeeMobileNumberInput(this.page),
      "+971501234567"
    );
    await this.fillText(
      selectors.employeeHomeAddressLine1Input(this.page),
      "12 Test Street"
    );
    await selectEmployeeOption(
      this.page,
      selectors.homeCountryCombobox(this.page),
      "India"
    );
    await this.fillText(selectors.homeCityInput(this.page), "Mumbai");
    await this.fillText(selectors.correspondenceEmailIdInput(this.page), email);
    await this.fillText(
      selectors.correspondenceMobileNumberInput(this.page),
      "+971501234567"
    );
    await this.selectAuthorisedHrSignatory();

    const details: EmployeeResidencePermitApplicationData["communicationDetails"] =
      {
        employeeEmailId: await selectors
          .employeeEmailIdInput(this.page)
          .inputValue(),
        employeeMobileNumber: await selectors
          .employeeMobileNumberInput(this.page)
          .inputValue(),
        employeeHomeCountryAddressLine1: await selectors
          .employeeHomeAddressLine1Input(this.page)
          .inputValue(),
        homeCountry: await readEmployeeControlValue(
          selectors.homeCountryCombobox(this.page)
        ),
        homeCity: await selectors.homeCityInput(this.page).inputValue(),
        correspondenceEmailId: await selectors
          .correspondenceEmailIdInput(this.page)
          .inputValue(),
        correspondenceMobileNumber: await selectors
          .correspondenceMobileNumberInput(this.page)
          .inputValue()
      };

    await clickEmployeeNext(this.page);
    await expect(
      selectors.medicalFitnessTestTypeCombobox(this.page)
    ).toBeVisible({ timeout: 30000 });
    return details;
  }

  private async fillText(
    field: ReturnType<typeof selectors.employeeEmailIdInput>,
    value: string
  ): Promise<void> {
    await expect(field).toBeVisible();
    await field.fill(value);
    await expect(field).toHaveValue(value);
  }

  private async selectAuthorisedHrSignatory(): Promise<void> {
    const signatory = selectors.authorisedHrSignatoryRadios(this.page).first();
    const wrapper = signatory.locator(
      "xpath=ancestor::div[contains(@class,'custom-radio-wrapper')][1]"
    );
    const label = wrapper.locator("label.custom-radio-label");
    await expect(label).toBeVisible();
    await label.click();
    await expect(signatory).toBeChecked();
  }
}
