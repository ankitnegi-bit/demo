import { expect } from "@playwright/test";
import { Page } from "playwright";
import { employeeResidencePermitLocators as selectors } from "../../locators/employee_residence_permit.locators";
import {
  fillEmployeeDate,
  readEmployeeControlValue,
  selectFirstEmployeeOption
} from "./helpers";
import type { EmployeeResidencePermitApplicationData } from "../../../support/employee_residence_permit_data";

export class EmployeeContractDetailsPage {
  constructor(private readonly page: Page) {}

  async expectContractTabActive(): Promise<void> {
    await expect(selectors.contractDetailsTab(this.page)).toBeVisible();
    await expect(selectors.activeContractDetailsTab(this.page)).toBeVisible({
      timeout: 30000
    });
  }

  async fillContractStartDate(date: string): Promise<void> {
    await fillEmployeeDate(
      selectors.contractStartDateInput(this.page),
      date,
      "Contract Start Date"
    );
  }

  async fillContinuousEmploymentDate(date: string): Promise<void> {
    await fillEmployeeDate(
      selectors.continuousEmploymentDateInput(this.page),
      date,
      "Continuous Employment Date"
    );
  }

  async fillNoticeDuringProbation(value: string): Promise<void> {
    await this.fillNumericField(
      selectors.noticeDuringProbationInput(this.page),
      value,
      "Notice During Probation Period (in days)"
    );
  }

  async selectProbationPeriod(): Promise<void> {
    await selectFirstEmployeeOption(
      this.page,
      selectors.probationPeriodCombobox(this.page),
      "Probation Period (in months)"
    );
  }

  async selectWorkingDaysPerWeek(): Promise<void> {
    await selectFirstEmployeeOption(
      this.page,
      selectors.workingDaysPerWeekCombobox(this.page),
      "Number of Working Days Per Week"
    );
  }

  async fillAnnualLeave(value: string): Promise<void> {
    await this.fillNumericField(
      selectors.annualLeaveInput(this.page),
      value,
      "Number of Annual Leave (Calendar Days)"
    );
  }

  async selectNoticePeriod(): Promise<void> {
    await selectFirstEmployeeOption(
      this.page,
      selectors.noticePeriodCombobox(this.page),
      "Notice Period (In days)"
    );
  }

  async checkEmployeeCodeOfConduct(): Promise<void> {
    await this.checkCheckbox(
      selectors.employeeCodeOfConductCheckbox(this.page),
      "Employee Code of Conduct"
    );
  }

  async checkNonCompetitionUndertaking(): Promise<void> {
    const checkbox = selectors.nonCompetitionUndertakingCheckbox(this.page);
    await this.checkCheckbox(
      checkbox,
      "Undertaking for Non-Competition"
    );
    await selectFirstEmployeeOption(
      this.page,
      selectors.nonCompeteRestrictionCombobox(this.page),
      "Non-Compete Restriction"
    );
    const competingCompanies = selectors.competingCompaniesInput(this.page);
    await expect(
      competingCompanies,
      "List of Competing Companies field should be visible"
    ).toBeVisible();
    await competingCompanies.fill("Example Company");
    await competingCompanies.press("Tab");
    await expect(
      competingCompanies,
      "List of Competing Companies should retain its value"
    ).toHaveValue("Example Company");
    const restrictedArea = selectors.restrictedAreaInput(this.page);
    await expect(
      restrictedArea,
      "Restricted Area field should be visible"
    ).toBeVisible();
    await restrictedArea.fill("United Arab Emirates");
    await restrictedArea.press("Tab");
    await expect(
      restrictedArea,
      "Restricted Area should retain its value"
    ).toHaveValue("United Arab Emirates");
    await selectFirstEmployeeOption(
      this.page,
      selectors.nonCompeteRestrictedForCombobox(this.page),
      "Non Compete Restricted For"
    );
    await selectFirstEmployeeOption(
      this.page,
      selectors.nonSolicitBusinessRestrictedForCombobox(this.page),
      "Non Solicit of Business Restricted For"
    );
    await selectFirstEmployeeOption(
      this.page,
      selectors.nonSolicitEmployeesRestrictedForCombobox(this.page),
      "Non Solicit of Employees Restricted For"
    );
    if (await checkbox.isChecked()) {
      await checkbox.uncheck();
    }
    await expect(checkbox).not.toBeChecked();
  }

  async readContractDetailsData(): Promise<
    EmployeeResidencePermitApplicationData["contractDetails"]
  > {
    const noticeDuringProbation = await selectors
      .noticeDuringProbationInput(this.page)
      .inputValue();
    const annualLeave = await selectors
      .annualLeaveInput(this.page)
      .inputValue();

    return {
      contractSignatureMethod: await readEmployeeControlValue(
        selectors.contractSignatureMethodInput(this.page)
      ),
      contractStartDate: await selectors
        .contractStartDateInput(this.page)
        .inputValue(),
      continuousEmploymentDate: await selectors
        .continuousEmploymentDateInput(this.page)
        .inputValue(),
      noticeDuringProbationPeriodInDays: this.parseInteger(
        noticeDuringProbation,
        "Notice During Probation Period (in days)"
      ),
      probationPeriodInMonths: this.parseInteger(
        await readEmployeeControlValue(
          selectors.probationPeriodCombobox(this.page)
        ),
        "Probation Period (in months)"
      ),
      disciplinaryProcedure: await readEmployeeControlValue(
        selectors.disciplinaryProcedureInput(this.page)
      ),
      grievanceProcedure: await readEmployeeControlValue(
        selectors.grievanceProcedureInput(this.page)
      ),
      salaryPaymentMethod: await readEmployeeControlValue(
        selectors.salaryPaymentMethodInput(this.page)
      ),
      numberOfWorkingDaysPerWeek: this.parseInteger(
        await readEmployeeControlValue(
          selectors.workingDaysPerWeekCombobox(this.page)
        ),
        "Number of Working Days Per Week"
      ),
      numberOfAnnualLeaveCalendarDays: this.parseInteger(
        annualLeave,
        "Number of Annual Leave (Calendar Days)"
      ),
      noticePeriodInDays: this.parseInteger(
        await readEmployeeControlValue(
          selectors.noticePeriodCombobox(this.page)
        ),
        "Notice Period (In days)"
      ),
      employeeCodeOfConduct: (await selectors
        .employeeCodeOfConductCheckbox(this.page)
        .isChecked())
        ? "Yes"
        : "No",
      undertakingForNonCompetition: (await selectors
        .nonCompetitionUndertakingCheckbox(this.page)
        .isChecked())
        ? "Yes"
        : "No"
    };
  }

  async clickPreview(): Promise<void> {
    const preview = selectors.previewButton(this.page);
    await expect(
      selectors.contractValidationAlerts(this.page),
      "Contract validation error banner should be absent"
    ).toBeHidden();
    await expect(
      preview,
      "PREVIEW should be enabled after completing Contract Details"
    ).toBeEnabled({ timeout: 30000 });
    await preview.click();
  }

  async expectPreviewPageDisplayed(): Promise<void> {
    await expect(
      selectors.previewApplicationHeading(this.page),
      "Preview Application heading should be displayed"
    ).toBeVisible({ timeout: 30000 });
  }

  private async fillNumericField(
    field: ReturnType<typeof selectors.noticeDuringProbationInput>,
    value: string,
    fieldName: string
  ): Promise<void> {
    await expect(field, `${fieldName} field should be visible`).toBeVisible();
    await field.fill(value);
    await field.press("Tab");
    await expect(field, `${fieldName} should retain ${value}`).toHaveValue(value);
  }

  private async checkCheckbox(
    checkbox: ReturnType<typeof selectors.employeeCodeOfConductCheckbox>,
    fieldName: string
  ): Promise<void> {
    await expect(
      checkbox,
      `${fieldName} checkbox should be attached`
    ).toBeAttached();
    if (!(await checkbox.isChecked())) {
      await checkbox.check();
    }
    await expect(checkbox, `${fieldName} should be selected`).toBeChecked();
  }

  private parseInteger(value: string, fieldName: string): number {
    const parsed = Number.parseInt(value, 10);
    if (!Number.isFinite(parsed)) {
      throw new Error(`Could not read a numeric value for ${fieldName}: "${value}".`);
    }
    return parsed;
  }
}
