import { expect } from "@playwright/test";
import { Page } from "playwright";
import { employeeResidencePermitLocators as selectors } from "../../locators/employee_residence_permit.locators";
import {
  clickEmployeeNext,
  readEmployeeControlValue,
  selectEmployeeLanguages,
  selectEmployeeOption,
  selectRandomEmployeeOption
} from "./helpers";
import type { EmployeeResidencePermitApplicationData } from "../../../support/employee_residence_permit_data";

export interface EmployeePersonalDetails {
  firstNameEnglish: string;
  lastNameEnglish: string;
  fatherName: string;
  motherName: string;
}

export class EmployeePersonalDetailsPage {
  constructor(private readonly page: Page) {}

  async fillMandatoryFields(
    data: EmployeePersonalDetails
  ): Promise<EmployeeResidencePermitApplicationData["personalDetails"]> {
    await expect(selectors.personalDetailsTab(this.page)).toBeVisible();
    await expect(selectors.titleCombobox(this.page)).toBeVisible();

    await selectEmployeeOption(
      this.page,
      selectors.titleCombobox(this.page),
      /^Mr\.?$/
    );
    await this.fillText(
      selectors.firstNameEnglishInput(this.page),
      data.firstNameEnglish
    );
    await this.fillText(
      selectors.lastNameEnglishInput(this.page),
      data.lastNameEnglish
    );
    await this.fillText(selectors.fatherNameInput(this.page), data.fatherName);
    await this.fillText(selectors.motherNameInput(this.page), data.motherName);
    await selectEmployeeOption(
      this.page,
      selectors.maritalStatusCombobox(this.page),
      "Single"
    );
    const religion = await selectRandomEmployeeOption(
      this.page,
      selectors.religionCombobox(this.page),
      "Religion"
    );
    const languages = await selectEmployeeLanguages(
      this.page,
      selectors.languagesAvailableListbox(this.page),
      selectors.languagesSelectedListbox(this.page),
      selectors.addLanguagesButton(this.page)
    );
    const highestQualification = await selectRandomEmployeeOption(
      this.page,
      selectors.highestQualificationCombobox(this.page),
      "Highest Qualification"
    );

    await this.verifyMandatoryFieldsAreFilled(data);
    const details: EmployeeResidencePermitApplicationData["personalDetails"] = {
      title: await readEmployeeControlValue(selectors.titleCombobox(this.page)),
      firstNameEnglish: await selectors
        .firstNameEnglishInput(this.page)
        .inputValue(),
      lastNameEnglish: await selectors
        .lastNameEnglishInput(this.page)
        .inputValue(),
      fathersName: await selectors.fatherNameInput(this.page).inputValue(),
      mothersName: await selectors.motherNameInput(this.page).inputValue(),
      religion,
      maritalStatus: await readEmployeeControlValue(
        selectors.maritalStatusCombobox(this.page)
      ),
      languagesSpoken: languages.join(", "),
      highestQualification
    };
    await clickEmployeeNext(this.page);
    await expect(selectors.passportNumberInput(this.page)).toBeVisible({
      timeout: 30000
    });
    return details;
  }

  private async fillText(
    field: ReturnType<typeof selectors.firstNameEnglishInput>,
    value: string
  ): Promise<void> {
    await expect(field).toBeVisible();
    await field.fill(value);
    await expect(field).toHaveValue(value);
  }

  private async verifyMandatoryFieldsAreFilled(
    data: EmployeePersonalDetails
  ): Promise<void> {
    const requiredTextFields = [
      [selectors.firstNameEnglishInput(this.page), data.firstNameEnglish],
      [selectors.lastNameEnglishInput(this.page), data.lastNameEnglish],
      [selectors.fatherNameInput(this.page), data.fatherName],
      [selectors.motherNameInput(this.page), data.motherName]
    ] as const;
    for (const [field, value] of requiredTextFields) {
      await expect(field).toHaveValue(value);
    }

    const requiredSelections = [
      ["Title", selectors.titleCombobox(this.page)],
      ["Marital Status", selectors.maritalStatusCombobox(this.page)],
      ["Religion", selectors.religionCombobox(this.page)],
      ["Highest Qualification", selectors.highestQualificationCombobox(this.page)]
    ] as const;
    for (const [fieldName, control] of requiredSelections) {
      const value = await readEmployeeControlValue(control);
      if (!value || /^(?:--none--|select an option)$/i.test(value)) {
        throw new Error(`Required ${fieldName} was not selected.`);
      }
    }
  }
}
