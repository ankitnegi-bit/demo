import { Given, Then, When } from "@cucumber/cucumber";
import { faker } from "@faker-js/faker";
import { mkdir } from "node:fs/promises";
import { randomInt } from "node:crypto";
import path from "node:path";
import { playwrightConfig } from "../../config/playwright.config";
import { saveEmployeeResidencePermitData } from "../../support/employee_residence_permit_data";
import { saveServiceRequestData } from "../../support/service_request_data";
import { CustomWorld } from "../../support/world";
import { EmployeeApplicantIdentificationPage } from "../page_Objects/employee_residence_permit/applicant_identification.page";
import { EmployeeCommunicationDetailsPage } from "../page_Objects/employee_residence_permit/communication_details.page";
import { EmployeeContractDetailsPage } from "../page_Objects/employee_residence_permit/contract_details.page";
import { EmployeeEmploymentDetailsPage } from "../page_Objects/employee_residence_permit/employment_details.page";
import { EmployeeResidencePermitNavigationPage } from "../page_Objects/employee_residence_permit/navigation.page";
import { EmployeePassportDetailsPage } from "../page_Objects/employee_residence_permit/passport_details.page";
import { EmployeePersonalDetailsPage } from "../page_Objects/employee_residence_permit/personal_details.page";
import { EmployeePaymentSubmissionPage } from "../page_Objects/employee_residence_permit/payment_submission.page";
import { EmployeePreviewApplicationPage } from "../page_Objects/employee_residence_permit/preview_application.page";
import { EmployeeServiceRequestPage } from "../page_Objects/employee_residence_permit/service_request.page";
import { EmployeeUploadDocumentsPage } from "../page_Objects/employee_residence_permit/upload_documents.page";
import { EmployeeVisaDetailsPage } from "../page_Objects/employee_residence_permit/visa_details.page";

Given(
  "I open the new employee residence permit SR form",
  { timeout: 180000 },
  async function (this: CustomWorld) {
    this.newPermitTab = await new EmployeeResidencePermitNavigationPage(
      this.page
    ).openForm(this.context);
    this.page = this.newPermitTab;
    await new EmployeeApplicantIdentificationPage(
      this.page
    ).verifySearchFormIsDisplayed();
  }
);

When(
  "I identify a new applicant using generated passport details",
  { timeout: 180000 },
  async function (this: CustomWorld) {
    this.employeeApplicantPassportNumber = String(
      randomInt(100_000_000, 1_000_000_000)
    );
    this.employeeApplicantNationality =
      await new EmployeeApplicantIdentificationPage(
        this.page
      ).identifyNewApplicant(this.employeeApplicantPassportNumber);
  }
);

When(
  "I complete all mandatory Personal Details",
  { timeout: 180000 },
  async function (this: CustomWorld) {
    this.employeePersonalDetailsData = {
      firstNameEnglish: faker.person.firstName(),
      lastNameEnglish: `${faker.person.lastName()}TEST`,
      fatherName: faker.person.firstName("male"),
      motherName: faker.person.firstName("female")
    };

    const personalDetailsPage = new EmployeePersonalDetailsPage(this.page);
    this.employeeResidencePermitData.personalDetails =
      await personalDetailsPage.fillMandatoryFields(
        this.employeePersonalDetailsData
      );
  }
);

When(
  "I complete all mandatory Passport Details",
  { timeout: 180000 },
  async function (this: CustomWorld) {
    if (!this.employeePersonalDetailsData) {
      throw new Error("Personal Details test data was not generated.");
    }

    if (!this.employeeApplicantNationality) {
      throw new Error("Applicant nationality was not selected.");
    }

    const passportDetailsPage = new EmployeePassportDetailsPage(this.page);
    const passportDetails = await passportDetailsPage.fillMandatoryFields(
      `${this.employeePersonalDetailsData.firstNameEnglish} ${this.employeePersonalDetailsData.lastNameEnglish}`
    );
    this.employeeResidencePermitData.passportDetails = {
      passportNumber: passportDetails.passportNumber,
      passportType: passportDetails.passportType,
      placeOfIssue: passportDetails.placeOfIssue,
      passportIssueDate: passportDetails.passportIssueDate,
      passportExpiryDate: passportDetails.passportExpiryDate,
      fullNameAsPerPassport: passportDetails.fullNameAsPerPassport,
      gender: passportDetails.gender,
      dateOfBirth: passportDetails.dateOfBirth,
      nationality: this.employeeApplicantNationality,
      countryOfBirth: passportDetails.countryOfBirth,
      placeOfBirth: passportDetails.placeOfBirth
    };
  }
);

When(
  "I complete all mandatory Communication Details",
  { timeout: 180000 },
  async function (this: CustomWorld) {
    if (!this.employeeApplicantPassportNumber) {
      throw new Error("Applicant test data was not generated.");
    }
    const communicationDetailsPage = new EmployeeCommunicationDetailsPage(
      this.page
    );
    this.employeeResidencePermitData.communicationDetails =
      await communicationDetailsPage.fillMandatoryFields(
      `employee.${this.employeeApplicantPassportNumber}@example.com`
    );
  }
);

When(
  "I complete Visa Details for an employee outside the UAE",
  { timeout: 180000 },
  async function (this: CustomWorld) {
    const visaDetailsPage = new EmployeeVisaDetailsPage(this.page);
    this.employeeResidencePermitData.visaDetails =
      await visaDetailsPage.completeOutsideUaeDetails();
  }
);

Then(
  "the Employment Details tab is displayed",
  async function (this: CustomWorld) {
    await new EmployeeEmploymentDetailsPage(
      this.page
    ).verifyEmploymentDetailsIsDisplayed();
  }
);

When(
  "I complete all mandatory Employment Details",
  { timeout: 180000 },
  async function (this: CustomWorld) {
    const employmentDetailsPage = new EmployeeEmploymentDetailsPage(this.page);
    this.employeeResidencePermitData.employmentDetails =
      await employmentDetailsPage.completeMandatoryFields();
  }
);

Then(
  "the Contract Details tab is displayed",
  async function (this: CustomWorld) {
    await new EmployeeContractDetailsPage(this.page).expectContractTabActive();
  }
);

When(
  "I complete all mandatory Contract Details",
  { timeout: 180000 },
  async function (this: CustomWorld) {
    const contractDetailsPage = new EmployeeContractDetailsPage(this.page);
    await contractDetailsPage.expectContractTabActive();

    const contractStartDate = new Date();
    contractStartDate.setDate(contractStartDate.getDate() + 1);
    const date = `${String(contractStartDate.getDate()).padStart(2, "0")}/${String(
      contractStartDate.getMonth() + 1
    ).padStart(2, "0")}/${contractStartDate.getFullYear()}`;

    await contractDetailsPage.fillContractStartDate(date);
    await contractDetailsPage.fillContinuousEmploymentDate(date);
    await contractDetailsPage.fillNoticeDuringProbation("30");
    await contractDetailsPage.selectProbationPeriod();
    await contractDetailsPage.selectWorkingDaysPerWeek();
    await contractDetailsPage.fillAnnualLeave("30");
    await contractDetailsPage.selectNoticePeriod();
    await contractDetailsPage.checkEmployeeCodeOfConduct();
    await contractDetailsPage.checkNonCompetitionUndertaking();
    this.employeeResidencePermitData.contractDetails =
      await contractDetailsPage.readContractDetailsData();
  }
);

When(
  "I open the application preview",
  async function (this: CustomWorld) {
    await new EmployeeContractDetailsPage(this.page).clickPreview();
  }
);

Then(
  "the Preview Application page is displayed",
  async function (this: CustomWorld) {
    await new EmployeeContractDetailsPage(
      this.page
    ).expectPreviewPageDisplayed();
    const data = this.employeeResidencePermitData;
    if (
      !data.personalDetails ||
      !data.passportDetails ||
      !data.communicationDetails ||
      !data.visaDetails ||
      !data.employmentDetails ||
      !data.contractDetails
    ) {
      throw new Error(
        "Cannot save application details because one or more flow sections were not captured."
      );
    }
    this.employeeResidencePermitDataFilePath =
      await saveEmployeeResidencePermitData({
        personalDetails: data.personalDetails,
        passportDetails: data.passportDetails,
        communicationDetails: data.communicationDetails,
        visaDetails: data.visaDetails,
        employmentDetails: data.employmentDetails,
        contractDetails: data.contractDetails
      });
    console.log(
      `Saved employee residence permit data to ${this.employeeResidencePermitDataFilePath}`
    );
  }
);

When(
  "I confirm the application and accept the Disclaimer & Terms",
  { timeout: 180000 },
  async function (this: CustomWorld) {
    await new EmployeePreviewApplicationPage(
      this.page
    ).confirmAndAcceptDisclaimer();
  }
);

Then(
  "the service request confirmation message is displayed",
  async function (this: CustomWorld) {
    this.employeeServiceRequestNumber =
      await new EmployeePreviewApplicationPage(
        this.page
      ).expectServiceRequestConfirmationMessageDisplayed();
  }
);

Then(
  "the service request number is saved to a JSON file",
  async function (this: CustomWorld) {
    if (!this.employeeServiceRequestNumber) {
      throw new Error(
        "Cannot save the service request number because the confirmation number was not captured."
      );
    }
    if (!this.employeeResidencePermitDataFilePath) {
      throw new Error(
        "Cannot update application details because the data file path was not captured."
      );
    }
    this.employeeResidencePermitDataFilePath = saveServiceRequestData(
      this.employeeResidencePermitDataFilePath,
      this.employeeServiceRequestNumber
    );
    console.log(
      `Saved employee residence permit data to ${this.employeeResidencePermitDataFilePath}`
    );
  }
);

When(
  "I acknowledge the confirmation message",
  async function (this: CustomWorld) {
    await new EmployeePreviewApplicationPage(
      this.page
    ).acknowledgeConfirmationMessage();
  }
);

Then(
  "the Upload Documents page is displayed",
  async function (this: CustomWorld) {
    await new EmployeeUploadDocumentsPage(this.page).expectDisplayed();
  }
);

When(
  "I upload all required documents from the test data attachments",
  { timeout: 420000 },
  async function (this: CustomWorld) {
    const result = await new EmployeeUploadDocumentsPage(
      this.page
    ).uploadAvailableDocuments();
    for (const field of result.uploaded) {
      console.log(`Uploaded document field: ${field}`);
    }
    for (const item of result.skipped) {
      console.log(`Skipped document field "${item.field}": ${item.reason}`);
    }
  }
);

When(
  "I save and proceed to Payment and Submission",
  async function (this: CustomWorld) {
    await new EmployeeUploadDocumentsPage(this.page).saveAndProceed();
  }
);

Then(
  "the Payment and Submission page is displayed",
  async function (this: CustomWorld) {
    await new EmployeePaymentSubmissionPage(this.page).expectDisplayed();
  }
);

When(
  "I pay and submit the service request",
  { timeout: 180000 },
  async function (this: CustomWorld) {
    await new EmployeePaymentSubmissionPage(this.page).payAndSubmit();
  }
);

Then(
  "the payment successful message is displayed",
  { timeout: 180000 },
  async function (this: CustomWorld) {
    await new EmployeePaymentSubmissionPage(
      this.page
    ).expectPaymentSuccessfulMessageDisplayed();
  }
);

Then(
  "a screenshot of the Payment Successful popup is saved",
  async function (this: CustomWorld) {
    if (!this.employeeServiceRequestNumber) {
      throw new Error(
        "Cannot name the Payment Successful screenshot because the service request number was not captured."
      );
    }
    const screenshotPath = path.join(
      playwrightConfig.artifactsDirectory,
      "screenshots",
      `payment-successful-${this.employeeServiceRequestNumber}.png`
    );
    await mkdir(path.dirname(screenshotPath), { recursive: true });
    await new EmployeePaymentSubmissionPage(
      this.page
    ).expectPaymentSuccessfulMessageDisplayed();
    const screenshot = await this.page.screenshot({ path: screenshotPath });
    await this.attach(screenshot, "image/png");
    console.log(`Saved Payment Successful screenshot to ${screenshotPath}`);
  }
);

When(
  "I acknowledge the payment successful message",
  async function (this: CustomWorld) {
    await new EmployeePaymentSubmissionPage(
      this.page
    ).acknowledgePaymentSuccessfulMessage();
  }
);

Then(
  "the service request page is displayed",
  async function (this: CustomWorld) {
    await new EmployeeServiceRequestPage(this.page).expectDisplayed();
  }
);

Then(
  "the service request status is {string}",
  async function (this: CustomWorld, status: string) {
    await new EmployeeServiceRequestPage(this.page).expectStatus(status);
  }
);

