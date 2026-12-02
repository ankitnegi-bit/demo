import { expect } from "@playwright/test";
import { Locator, Page } from "playwright";
import { employeeResidencePermitLocators as selectors } from "../../locators/employee_residence_permit.locators";

export class EmployeePreviewApplicationPage {
  constructor(private readonly page: Page) {}

  async confirmAndAcceptDisclaimer(): Promise<void> {
    const pageConfirm = selectors.previewConfirmButton(this.page).first();
    await pageConfirm.scrollIntoViewIfNeeded();
    await expect(
      pageConfirm,
      "Preview Application CONFIRM button should be visible"
    ).toBeVisible();
    await pageConfirm.click();

    const checkbox = selectors.disclaimerCheckbox(this.page);
    await expect(
      checkbox,
      "Disclaimer & Terms agreement checkbox should be visible"
    ).toBeVisible();
    const disclaimerPopup = await this.popupContaining("Disclaimer & Terms");
    const popupContent = disclaimerPopup.locator(".slds-modal__content");
    if (await popupContent.count()) {
      await popupContent.evaluate((element) => {
        element.scrollTop = element.scrollHeight;
      });
    } else {
      await disclaimerPopup.evaluate((element) => {
        element.scrollTop = element.scrollHeight;
      });
    }

    await checkbox.check();
    const confirm = selectors.disclaimerConfirmButton(disclaimerPopup);
    await expect(
      confirm,
      "Disclaimer popup CONFIRM button should be enabled after accepting the terms"
    ).toBeEnabled();
    await confirm.click();
    await expect(
      disclaimerPopup,
      "Disclaimer & Terms popup should close after confirmation"
    ).toBeHidden();
  }

  async expectServiceRequestConfirmationMessageDisplayed(): Promise<string> {
    const message = selectors.confirmationMessage(this.page);
    await expect(
      message,
      "Service request confirmation message should be displayed"
    ).toBeVisible({ timeout: 60000 });
    const text = await message.innerText();
    const match = /Service request (\d+) has been successfully confirmed/i.exec(
      text
    );
    if (!match) {
      throw new Error(
        `Could not extract the service request number from confirmation message: "${text}".`
      );
    }
    return match[1];
  }

  async acknowledgeConfirmationMessage(): Promise<void> {
    const message = selectors.confirmationMessage(this.page);
    const popup = await this.popupContaining(
      /Service request \d+ has been successfully confirmed/i
    );
    const okButton = selectors.confirmationOkButton(popup);
    await expect(
      okButton,
      "Service request confirmation popup Ok button should be visible"
    ).toBeVisible();
    await okButton.click();
    await expect(
      popup,
      "Service request confirmation popup should close after acknowledgement"
    ).toBeHidden();
    await expect(message).toBeHidden();
    await expect(this.page).toHaveURL(selectors.uploadDocumentsPageUrl);
  }

  private async popupContaining(text: string | RegExp): Promise<Locator> {
    const dialogs = this.page.getByRole("dialog").filter({ hasText: text });
    if (await dialogs.count()) {
      const dialog = dialogs.last();
      await expect(dialog, "Expected popup dialog should be visible").toBeVisible();
      return dialog;
    }

    const lightningModals = this.page
      .locator(".slds-modal:visible")
      .filter({ hasText: text });
    if (await lightningModals.count()) {
      const modal = lightningModals.last();
      await expect(modal, "Expected Lightning popup should be visible").toBeVisible();
      return modal;
    }

    const textLocator = this.page.getByText(text).last();
    const popup = textLocator.locator("xpath=ancestor::*[.//button][1]");
    await expect(
      popup,
      "Expected popup container with its action button should be visible"
    ).toBeVisible();
    return popup;
  }
}
