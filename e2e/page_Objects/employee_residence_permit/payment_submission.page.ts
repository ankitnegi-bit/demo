import { expect } from "@playwright/test";
import { Locator, Page } from "playwright";
import { employeeResidencePermitLocators as selectors } from "../../locators/employee_residence_permit.locators";
import { waitForEmployeePortalSpinnerToHide } from "./helpers";

export class EmployeePaymentSubmissionPage {
  constructor(private readonly page: Page) {}

  async expectDisplayed(): Promise<void> {
    await expect(this.page).toHaveURL(selectors.paymentAndSubmissionPageUrl);
    await waitForEmployeePortalSpinnerToHide(this.page);
  }

  async payAndSubmit(): Promise<void> {
    const pageButton = selectors.payAndSubmitButton(this.page).first();
    await expect(
      pageButton,
      "Payment and Submission PAY AND SUBMIT button should be visible"
    ).toBeVisible();
    await expect(
      pageButton,
      "Payment and Submission PAY AND SUBMIT button should be enabled"
    ).toBeEnabled({ timeout: 60000 });
    await pageButton.click();

    const popup = selectors.paymentConfirmationDialog(this.page);
    await expect(
      popup,
      "Payment confirmation dialog should be visible"
    ).toBeVisible({ timeout: 60000 });
    await waitForEmployeePortalSpinnerToHide(this.page);
    const proceedButton = selectors.proceedToPayButton(popup);
    await expect(
      proceedButton,
      "Payment confirmation popup PROCEED TO PAY button should be enabled"
    ).toBeEnabled();
    await proceedButton.click();
  }

  async expectPaymentSuccessfulMessageDisplayed(): Promise<void> {
    await expect(
      selectors.paymentSuccessfulMessage(this.page),
      "Payment Successful message should be displayed"
    ).toBeVisible({ timeout: 60000 });
    const popup = await this.popupContaining(/Payment Successful/i);
    await expect(
      popup,
      "Payment successful popup should be visible"
    ).toBeVisible({ timeout: 60000 });
    await expect(
      selectors.popupOkButton(popup),
      "Payment successful popup OK button should be visible"
    ).toBeVisible({ timeout: 60000 });
  }

  async acknowledgePaymentSuccessfulMessage(): Promise<void> {
    const message = selectors.paymentSuccessfulMessage(this.page);
    const popup = await this.popupContaining(/Payment Successful/i);
    const okButton = selectors.popupOkButton(popup);
    await expect(
      okButton,
      "Payment successful popup OK button should be visible"
    ).toBeVisible();
    await okButton.click();
    await expect(
      popup,
      "Payment successful popup should close after acknowledgement"
    ).toBeHidden();
    await expect(message).toBeHidden();
    await expect(this.page).toHaveURL(selectors.serviceRequestPageUrl, {
      timeout: 60000
    });
  }

  private async popupContaining(text: string | RegExp): Promise<Locator> {
    const dialogs = this.page.getByRole("dialog").filter({ hasText: text });
    if (await dialogs.count()) {
      return dialogs.last();
    }

    const modals = this.page
      .locator(".slds-modal:visible")
      .filter({ hasText: text });
    if (await modals.count()) {
      return modals.last();
    }

    const message = this.page.getByText(text).last();
    const popup = message.locator("xpath=ancestor::*[.//button][1]");
    await expect(
      popup,
      "Payment successful popup container should be visible"
    ).toBeVisible();
    return popup;
  }
}
