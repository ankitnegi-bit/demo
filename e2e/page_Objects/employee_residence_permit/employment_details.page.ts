import { expect } from "@playwright/test";
import { Locator, Page } from "playwright";
import { employeeResidencePermitLocators as selectors } from "../../locators/employee_residence_permit.locators";
import {
  clickEmployeeNext,
  getControlledListbox,
  readEmployeeControlValue,
  selectFirstEmployeeOption
} from "./helpers";
import type { EmployeeResidencePermitApplicationData } from "../../../support/employee_residence_permit_data";

export class EmployeeEmploymentDetailsPage {
  constructor(private readonly page: Page) {}

  async completeMandatoryFields(): Promise<
    EmployeeResidencePermitApplicationData["employmentDetails"]
  > {
    await this.openTab();
    await this.searchAndSelectJobTitle("Admin");
    await selectFirstEmployeeOption(
      this.page,
      this.getDropdownButton("Executive Status"),
      "Executive Status"
    );
    await selectFirstEmployeeOption(
      this.page,
      this.getDropdownButton("Day of Salary Transfer"),
      "Day of Salary Transfer"
    );
    await this.fillSalary("5000");

    for (const benefit of [
      "Accommodation Provided",
      "Commission Provided",
      "Children School Provided",
      "Telephone Provided",
      "Ticket Provided",
      "Transport Provided"
    ]) {
      await this.selectDropdownOption(benefit, "No");
    }

    const dropdowns = selectors.employmentDropdownButtons(this.page);
    const details: EmployeeResidencePermitApplicationData["employmentDetails"] =
      {
        jobTitle: await selectors.jobTitleSearch(this.page).inputValue(),
        executiveStatus: await readEmployeeControlValue(
          dropdowns["Executive Status"]
        ),
        dayOfSalaryTransfer: await readEmployeeControlValue(
          dropdowns["Day of Salary Transfer"]
        ),
        basicMonthlySalary: (await selectors
          .basicMonthlySalary(this.page)
          .inputValue()).replace(/\u00a0/g, " "),
        accommodationProvided: await readEmployeeControlValue(
          dropdowns["Accommodation Provided"]
        ),
        accommodationType: "",
        commissionProvided: await readEmployeeControlValue(
          dropdowns["Commission Provided"]
        ),
        childrenSchoolProvided: await readEmployeeControlValue(
          dropdowns["Children School Provided"]
        ),
        telephoneProvided: await readEmployeeControlValue(
          dropdowns["Telephone Provided"]
        ),
        ticketProvided: await readEmployeeControlValue(
          dropdowns["Ticket Provided"]
        ),
        transportProvided: await readEmployeeControlValue(
          dropdowns["Transport Provided"]
        )
      };

    await clickEmployeeNext(this.page);
    await expect(selectors.activeContractDetailsTab(this.page)).toBeVisible({
      timeout: 30000
    });
    return details;
  }

  async verifyEmploymentDetailsIsDisplayed(): Promise<void> {
    const tab = selectors.employmentDetailsTab(this.page);
    await expect(tab).toBeVisible();
    await expect(tab).toHaveAttribute("aria-selected", "true");
    await expect(selectors.jobTitleSearch(this.page)).toBeVisible();
  }

  private async openTab(): Promise<void> {
    const tab = selectors.employmentDetailsTab(this.page);
    await expect(tab).toBeVisible();
    if ((await tab.getAttribute("aria-selected")) !== "true") {
      await tab.click();
    }
    await expect(tab).toHaveAttribute("aria-selected", "true", {
      timeout: 30000
    });
  }

  private async searchAndSelectJobTitle(text: string): Promise<void> {
    const search = selectors.jobTitleSearch(this.page);
    await expect(search).toBeVisible();
    await search.fill(text);

    const suggestion = selectors.jobSuggestionByTitle(
      this.page,
      "ACADEMIC ADMINISTRATOR"
    ).first();
    await expect(suggestion).toBeVisible({ timeout: 30000 });
    await suggestion.click();
    await expect(selectors.jobSuggestions(this.page).first()).toBeHidden();
  }

  private async selectDropdownOption(
    dropdownName: string,
    optionText: string
  ): Promise<void> {
    const button = this.getDropdownButton(dropdownName);
    const listbox = await this.openDropdown(button, dropdownName);
    const roleOption = listbox.getByRole("option", {
      name: optionText,
      exact: true
    });
    if (await roleOption.count()) {
      await expect(roleOption.first()).toBeVisible();
      await roleOption.first().click();
    } else {
      const dataValueOption = listbox.locator(
        `[data-value="${optionText}"]`
      );
      if (await dataValueOption.count()) {
        await expect(dataValueOption.first()).toBeVisible();
        await dataValueOption.first().click();
      } else {
        const textOption = listbox.getByText(optionText, { exact: true });
        await expect(textOption).toBeVisible();
        await textOption.click();
      }
    }
    await expect(listbox).toBeHidden();
    await expect(button).toHaveAttribute("data-value", optionText);
  }

  private async fillSalary(value: string): Promise<void> {
    const salary = selectors.basicMonthlySalary(this.page);
    await expect(salary).toBeVisible();
    await salary.fill(value);
    await salary.press("Tab");
    const formattedValue = await salary.inputValue();
    const numericValue = Number(formattedValue.replace(/[^\d.-]/g, ""));
    expect(numericValue, "Basic Monthly Salary should retain the entered amount").toBe(
      Number(value)
    );
  }

  private async openDropdown(
    button: Locator,
    dropdownName: string
  ): Promise<Locator> {
    await expect(button, `${dropdownName} dropdown should be visible`).toBeVisible();
    await button.click();
    const listbox = await getControlledListbox(this.page, button);
    await expect(listbox, `${dropdownName} list should open`).toBeVisible();
    return listbox;
  }

  private getDropdownButton(dropdownName: string): Locator {
    const dropdown = Object.entries(
      selectors.employmentDropdownButtons(this.page)
    ).find(([name]) => name === dropdownName);
    if (!dropdown) {
      throw new Error(`Unsupported Employment Details dropdown: "${dropdownName}".`);
    }
    return dropdown[1];
  }
}
