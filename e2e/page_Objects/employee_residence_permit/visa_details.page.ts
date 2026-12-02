import { expect } from "@playwright/test";
import { Page } from "playwright";
import { employeeResidencePermitLocators as selectors } from "../../locators/employee_residence_permit.locators";
import {
  clickEmployeeNext,
  readEmployeeControlValue,
  selectEmployeeOption
} from "./helpers";
import type { EmployeeResidencePermitApplicationData } from "../../../support/employee_residence_permit_data";

export class EmployeeVisaDetailsPage {
  constructor(private readonly page: Page) {}

  async completeOutsideUaeDetails(): Promise<
    EmployeeResidencePermitApplicationData["visaDetails"]
  > {
    await expect(selectors.visaDetailsTab(this.page)).toBeVisible();
    await this.selectIfEmpty(
      selectors.visaValidityPeriodCombobox(this.page),
      "1 Year Valid Employment Visa"
    );
    await this.selectIfEmpty(
      selectors.applicationPriorityCombobox(this.page),
      "No"
    );
    await selectEmployeeOption(
      this.page,
      selectors.medicalFitnessTestTypeCombobox(this.page),
      "Regular (24) Hours"
    );

    const insideUae =
      selectors.employeeCurrentlyInsideUaeCheckbox(this.page);
    await expect(insideUae).toBeAttached();
    if (await insideUae.isChecked()) {
      await insideUae.uncheck({ force: true });
    }
    await expect(insideUae).not.toBeChecked();
    await expect(selectors.oldVisaTypeCombobox(this.page)).toBeHidden();

    const details: EmployeeResidencePermitApplicationData["visaDetails"] = {
      visaValidityPeriod: await readEmployeeControlValue(
        selectors.visaValidityPeriodCombobox(this.page)
      ),
      medicalFitnessTestType: await readEmployeeControlValue(
        selectors.medicalFitnessTestTypeCombobox(this.page)
      ),
      applicationPriority: await readEmployeeControlValue(
        selectors.applicationPriorityCombobox(this.page)
      ),
      isEmployeeCurrentlyInsideUAE: (await insideUae.isChecked())
        ? "Yes"
        : "No"
    };

    await clickEmployeeNext(this.page);
    await expect(selectors.employmentDetailsTab(this.page)).toBeVisible({
      timeout: 30000
    });
    return details;
  }

  private async selectIfEmpty(
    combobox: ReturnType<typeof selectors.visaValidityPeriodCombobox>,
    option: string
  ): Promise<void> {
    const currentValue = await readEmployeeControlValue(combobox);
    if (!currentValue || /^(?:--none--|select an option)$/i.test(currentValue)) {
      await selectEmployeeOption(this.page, combobox, option);
    }
  }
}
