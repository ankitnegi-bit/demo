import { expect } from "@playwright/test";
import { Locator, Page } from "playwright";
import { employeeResidencePermitLocators as selectors } from "../../locators/employee_residence_permit.locators";

function escapeAttributeValue(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

export async function selectEmployeeOption(
  page: Page,
  combobox: Locator,
  optionName: string | RegExp
): Promise<void> {
  await expect(combobox).toBeVisible();
  const tagName = await combobox.evaluate((element) =>
    element.tagName.toLowerCase()
  );

  if (tagName === "select") {
    const options = await combobox.locator("option").evaluateAll((elements) =>
      elements.map((element) => {
        const option = element as HTMLOptionElement;
        return {
          label: (option.label || option.textContent || "").trim(),
          value: option.value,
          disabled: option.disabled
        };
      })
    );
    const selected = options.find(
      (option) =>
        !option.disabled &&
        (typeof optionName === "string"
          ? option.label === optionName
          : optionName.test(option.label))
    );
    if (!selected) {
      throw new Error(`Could not find dropdown option "${String(optionName)}".`);
    }
    await combobox.selectOption({ value: selected.value });
    await expect(combobox).toHaveValue(selected.value);
    return;
  }

  await combobox.click();
  const listbox = await getControlledListbox(page, combobox);
  const option = listbox.getByRole("option", {
    name: optionName,
    ...(typeof optionName === "string" ? { exact: true } : {})
  });
  await expect(option).toBeVisible();
  await option.click();
  await expect(listbox).toBeHidden();
}

export async function selectFirstEmployeeOption(
  page: Page,
  combobox: Locator,
  fieldName: string
): Promise<void> {
  await expect(
    combobox,
    `${fieldName} dropdown should be visible`
  ).toBeVisible();
  await expect(combobox).toHaveAttribute("role", "combobox");
  await combobox.click();
  const listbox = await getControlledListbox(page, combobox);
  const options = listbox.getByRole("option");
  if (await options.count()) {
    await expect(
      options.first(),
      `${fieldName} should have an option`
    ).toBeVisible();
    await options.first().click();
  } else {
    const dataValueOption = listbox.locator("[data-value]").first();
    if (await dataValueOption.count()) {
      await expect(
        dataValueOption,
        `${fieldName} should have an option`
      ).toBeVisible();
      await dataValueOption.click();
    } else {
      const textOption = listbox.getByText(/\S+/).first();
      await expect(
        textOption,
        `${fieldName} should have an option`
      ).toBeVisible();
      await textOption.click();
    }
  }
  await expect(listbox).toBeHidden();
  await expect(
    combobox,
    `${fieldName} should have a selected value`
  ).not.toHaveAttribute("data-value", "");
}

export async function selectRandomEmployeeOption(
  page: Page,
  combobox: Locator,
  fieldName: string
): Promise<string> {
  await expect(combobox).toBeVisible();
  const tagName = await combobox.evaluate((element) =>
    element.tagName.toLowerCase()
  );

  if (tagName === "select") {
    const options = await combobox.locator("option").evaluateAll((elements) =>
      elements.map((element) => {
        const option = element as HTMLOptionElement;
        return {
          label: (option.label || option.textContent || "").trim(),
          value: option.value,
          disabled: option.disabled
        };
      })
    );
    const choices = options.filter(
      (option) =>
        option.value &&
        !option.disabled &&
        !/^(?:--none--|select an option)$/i.test(option.label)
    );
    if (choices.length === 0) {
      throw new Error(`No selectable ${fieldName} options were found.`);
    }
    const choice = choices[Math.floor(Math.random() * choices.length)];
    await combobox.selectOption({ value: choice.value });
    await expect(combobox).toHaveValue(choice.value);
    return choice.label;
  }

  await combobox.click();
  const listbox = await getControlledListbox(page, combobox);
  const options = listbox.getByRole("option");
  await expect(options.first()).toBeVisible();
  const choices = await Promise.all(
    (await options.all()).map(async (option) => {
      const ariaLabel = await option.getAttribute("aria-label");
      const title = await option.getAttribute("title");
      const text = (await option.innerText()).trim();
      const name = ariaLabel?.trim() || text || title?.trim() || "";
      return {
        name,
        disabled: (await option.getAttribute("aria-disabled")) === "true"
      };
    })
  );
  const available = choices.filter(
    (choice) =>
      choice.name &&
      !choice.disabled &&
      !/^(?:--none--|select an option)$/i.test(choice.name)
  );
  if (available.length === 0) {
    throw new Error(`No selectable ${fieldName} options were found.`);
  }

  const choice = available[Math.floor(Math.random() * available.length)];
  await listbox.getByRole("option", { name: choice.name, exact: true }).click();
  await expect(listbox).toBeHidden();
  return choice.name;
}

export async function selectEmployeeLanguages(
  page: Page,
  available: Locator,
  selected: Locator,
  addButton: Locator
): Promise<string[]> {
  await expect(available).toBeVisible();
  const isNativeSelect =
    (await available.evaluate((element) =>
      element.tagName.toLowerCase()
    )) === "select";
  const options = available.getByRole("option");
  await expect(options.first()).toBeVisible();
  const names = (await Promise.all(
    (await options.all()).map(async (option) => {
      const ariaLabel = await option.getAttribute("aria-label");
      const title = await option.getAttribute("title");
      const text = (await option.innerText()).trim();
      return ariaLabel?.trim() || text || title?.trim() || "";
    })
  )).filter(Boolean);
  const english = names.find((name) => name.toUpperCase() === "ENGLISH");
  const otherLanguage = names.find(
    (name) =>
      name !== english &&
      !/^(?:--none--|select an option)$/i.test(name)
  );
  if (!english || !otherLanguage) {
    throw new Error(
      "The available languages must include ENGLISH and one other option."
    );
  }

  if (isNativeSelect) {
    const nativeOptions = await available.locator("option").evaluateAll(
      (elements) =>
        elements.map((element) => {
          const option = element as HTMLOptionElement;
          return {
            label: (option.label || option.textContent || "").trim(),
            value: option.value
          };
        })
    );
    const englishOption = nativeOptions.find(
      (option) => option.label === english
    );
    const otherOption = nativeOptions.find(
      (option) => option.label === otherLanguage
    );
    if (!englishOption || !otherOption) {
      throw new Error("Could not resolve the selected language values.");
    }
    await available.selectOption([
      { value: englishOption.value },
      { value: otherOption.value }
    ]);
  } else {
    await available.getByRole("option", { name: english, exact: true }).click();
    await available
      .getByRole("option", { name: otherLanguage, exact: true })
      .click({ modifiers: ["Control"] });
  }

  await expect(addButton).toBeEnabled();
  await addButton.click();
  await expect(
    selected.getByRole("option", { name: english, exact: true })
  ).toBeVisible();
  await expect(
    selected.getByRole("option", { name: otherLanguage, exact: true })
  ).toBeVisible();
  return [english, otherLanguage];
}

export async function readEmployeeControlValue(
  control: Locator
): Promise<string> {
  return control.evaluate((element) => {
    if (element instanceof HTMLSelectElement) {
      return element.selectedOptions[0]?.textContent?.trim() ?? "";
    }
    if (
      element instanceof HTMLInputElement ||
      element instanceof HTMLTextAreaElement
    ) {
      return element.value.trim();
    }
    return (
      element.textContent?.trim() ||
      element.getAttribute("aria-valuetext")?.trim() ||
      element.getAttribute("data-value")?.trim() ||
      ""
    );
  });
}

export async function getControlledListbox(
  page: Page,
  combobox: Locator
): Promise<Locator> {
  const listboxId = await combobox.getAttribute("aria-controls");
  if (!listboxId) {
    throw new Error("The custom dropdown does not identify its listbox.");
  }
  const listbox = page.locator(`[id="${escapeAttributeValue(listboxId)}"]`);
  await expect(listbox).toBeVisible();
  await expect(
    selectors.employeeDetailsLoadingOverlay(page),
    "Employee Details loading overlay should disappear before selecting a dropdown option"
  ).toHaveCount(0, { timeout: 60000 });
  return listbox;
}

const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
];

export async function fillEmployeeDate(
  field: Locator,
  date: string,
  fieldName: string
): Promise<void> {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(date);
  if (!match) {
    throw new Error(`${fieldName} date "${date}" must use DD/MM/YYYY format.`);
  }
  const day = Number(match[1]);
  const month = Number(match[2]) - 1;
  const year = Number(match[3]);
  const parsedDate = new Date(Date.UTC(year, month, day));
  if (
    parsedDate.getUTCFullYear() !== year ||
    parsedDate.getUTCMonth() !== month ||
    parsedDate.getUTCDate() !== day
  ) {
    throw new Error(`${fieldName} date "${date}" is not a valid calendar date.`);
  }

  const formattedDate = `${String(day).padStart(2, "0")}-${monthNames[
    month
  ].slice(0, 3)}-${year}`;
  await expect(field, `${fieldName} field should be visible`).toBeVisible();
  await field.fill(formattedDate);
  await field.press("Tab");
  await expect(
    field,
    `${fieldName} should accept ${formattedDate}`
  ).toHaveValue(formattedDate);
  await expect(
    field,
    `${fieldName} should not have a validation error`
  ).not.toHaveAttribute("aria-invalid", "true");
}

export async function clickEmployeeNext(page: Page): Promise<void> {
  const nextButton =
    (await page.getByRole("button", { name: /^NEXT(?:\s+Next Icon)?$/i }).count())
      ? page.getByRole("button", { name: /^NEXT(?:\s+Next Icon)?$/i })
      : page.getByRole("button", { name: /^next$/i });
  await expect(nextButton).toBeVisible();
  await expect(nextButton).toBeEnabled({ timeout: 30000 });
  await nextButton.click();
  await waitForEmployeePortalSpinnerToHide(page);
}

export async function waitForEmployeePortalSpinnerToHide(
  page: Page
): Promise<void> {
  await expect(
    selectors.portalLoadingSpinner(page),
    "Employee portal loading spinner should disappear before interacting with the next page"
  ).toHaveCount(0, { timeout: 60000 });
}
