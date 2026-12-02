import { Locator, Page } from "playwright";

function escapeAttributeValue(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

export const employeeResidencePermitLocators = {
  formUrl: "https://servicesuat.dmcc.ae/s/sr-creation",
  employeeDetailsHeading: (page: Page) =>
    page.getByRole("heading", { name: "Employee Details", exact: true }),
  passportDataText: (page: Page) =>
    page.getByText(/employee.?s passport data/i),
  passportNumberInput: (page: Page) =>
    page.getByRole("textbox", { name: /^Passport Number$/i }),
  nationalityCombobox: (page: Page) =>
    page.getByRole("combobox", { name: /nationality/i }),
  searchButton: (page: Page) =>
    page.getByRole("button", { name: /^search$/i }),
  noRecordMessage: (page: Page) =>
    page.getByText(
      "No record found. Please enter the details manually to proceed.",
      { exact: true }
    ),
  personalDetailsTab: (page: Page) =>
    page.getByRole("tab", { name: "Personal Details", exact: true }),
  passportDetailsTab: (page: Page) =>
    page.getByRole("tab", { name: "Passport Details", exact: true }),
  titleCombobox: (page: Page) =>
    page.getByRole("combobox", { name: "Title", exact: true }),
  firstNameEnglishInput: (page: Page) =>
    page.getByRole("textbox", {
      name: /^First Name(?: \(English\))?$/i
    }),
  lastNameEnglishInput: (page: Page) =>
    page.getByRole("textbox", {
      name: /^Last Name(?: \(English\))?$/i
    }),
  fatherNameInput: (page: Page) =>
    page.getByRole("textbox", { name: /^Father'?s Name$/i }),
  motherNameInput: (page: Page) =>
    page.getByRole("textbox", { name: /^Mother'?s Name$/i }),
  maritalStatusCombobox: (page: Page) =>
    page.getByRole("combobox", { name: "Marital Status", exact: true }),
  religionCombobox: (page: Page) =>
    page.getByRole("combobox", { name: "Religion", exact: true }),
  languagesAvailableListbox: (page: Page) =>
    page.getByRole("listbox", { name: /available/i }),
  languagesSelectedListbox: (page: Page) =>
    page.getByRole("listbox", { name: /selected/i }),
  addLanguagesButton: (page: Page) =>
    page.getByRole("button", {
      name: "Move selection to Selected",
      exact: true
    }),
  highestQualificationCombobox: (page: Page) =>
    page.getByRole("combobox", { name: /highest qualification/i }),
  passportTypeCombobox: (page: Page) =>
    page.getByRole("combobox", { name: "Passport Type", exact: true }),
  placeOfIssueInput: (page: Page) =>
    page.getByRole("textbox", { name: /^Place of Issue$/i }),
  passportIssueDateInput: (page: Page) =>
    page.getByRole("textbox", { name: /^Passport Issue Date$/i }),
  passportExpiryDateInput: (page: Page) =>
    page.getByRole("textbox", { name: /^Passport Expiry Date$/i }),
  passportFullNameEnglishInput: (page: Page) =>
    page.getByRole("textbox", {
      name: /^Full Name as per Passport \(English\)$/i
    }),
  genderCombobox: (page: Page) =>
    page.getByRole("combobox", { name: "Gender", exact: true }),
  dateOfBirthInput: (page: Page) =>
    page.getByRole("textbox", { name: /^Date of Birth$/i }),
  countryOfBirthCombobox: (page: Page) =>
    page.getByRole("combobox", { name: "Country of Birth", exact: true }),
  placeOfBirthInput: (page: Page) =>
    page.getByRole("textbox", { name: /^Place of Birth$/i }),
  communicationDetailsTab: (page: Page) =>
    page.getByRole("tab", { name: "Communication Details", exact: true }),
  employeeEmailIdInput: (page: Page) =>
    page.getByRole("textbox", { name: /^Employee Email ID$/i }),
  employeeMobileNumberInput: (page: Page) =>
    page.getByRole("textbox", { name: /^Employee Mobile Number$/i }),
  employeeHomeAddressLine1Input: (page: Page) =>
    page.getByRole("textbox", {
      name: /^Employee Home Country Address Line 1$/i
    }),
  homeCountryCombobox: (page: Page) =>
    page.getByRole("combobox", { name: /^Home Country$/i }),
  homeCityInput: (page: Page) =>
    page.getByRole("textbox", { name: /^Home City$/i }),
  correspondenceEmailIdInput: (page: Page) =>
    page.getByRole("textbox", { name: /^Correspondence Email ID$/i }),
  correspondenceMobileNumberInput: (page: Page) =>
    page.getByRole("textbox", {
      name: /^Correspondence Mobile Number$/i
    }),
  authorisedHrSignatoryRadios: (page: Page) =>
    page.locator('input[type="radio"].custom-radio-input'),
  visaDetailsTab: (page: Page) =>
    page.getByRole("tab", { name: "Visa Details", exact: true }),
  visaValidityPeriodCombobox: (page: Page) =>
    page.getByRole("combobox", { name: "Visa Validity Period", exact: true }),
  applicationPriorityCombobox: (page: Page) =>
    page.getByRole("combobox", { name: "Application Priority", exact: true }),
  medicalFitnessTestTypeCombobox: (page: Page) =>
    page.getByRole("combobox", {
      name: "Medical Fitness Test Type",
      exact: true
    }),
  employeeCurrentlyInsideUaeCheckbox: (page: Page) =>
    page.locator('input[name="Is_this_person_in_U_A_E_now__c"]'),
  oldVisaTypeCombobox: (page: Page) =>
    page.getByRole("combobox", { name: "Old Visa Type", exact: true }),
  employmentDetailsTab: (page: Page) =>
    page.getByRole("tab", { name: "Employment Details", exact: true }),
  contractDetailsTab: (page: Page) =>
    page.locator('a[data-tab-value="contract"]'),
  activeContractDetailsTab: (page: Page) =>
    page.locator('li.slds-is-active a[data-tab-value="contract"]'),
  contractSignatureMethodInput: (page: Page) =>
    page.locator('input[name="Employee_Selected_E_signature_Method__c"]'),
  contractStartDateInput: (page: Page) =>
    page.locator('input[name="Commencement_Date__c"]'),
  continuousEmploymentDateInput: (page: Page) =>
    page.locator('input[name="Continuous_Employment_Date__c"]'),
  noticeDuringProbationInput: (page: Page) =>
    page.locator('input[name="Notice_During_Probation_Period__c"]'),
  probationPeriodCombobox: (page: Page) =>
    page.locator('button[name="Probation_Period_in_months__c"]'),
  workingDaysPerWeekCombobox: (page: Page) =>
    page.locator('button[name="No_of_Days_Per_Week__c"]'),
  annualLeaveInput: (page: Page) =>
    page.locator('input[name="No_of_Days__c"]'),
  noticePeriodCombobox: (page: Page) =>
    page.locator('button[name="Termination_Notice_Period__c"]'),
  disciplinaryProcedureInput: (page: Page) =>
    page.locator('input[name="Disciplinary_procedure__c"]'),
  grievanceProcedureInput: (page: Page) =>
    page.locator('input[name="Grievance_procedure__c"]'),
  salaryPaymentMethodInput: (page: Page) =>
    page.locator('input[name="Payment_method__c"]'),
  employeeCodeOfConductCheckbox: (page: Page) =>
    page.locator('input[type="checkbox"][name="Employee_Code_of_Conduct__c"]'),
  nonCompetitionUndertakingCheckbox: (page: Page) =>
    page.locator('input[type="checkbox"][name="Non_Competition_agreement__c"]'),
  nonCompeteRestrictionCombobox: (page: Page) =>
    page.getByRole("combobox", {
      name: "Non-Compete Restriction",
      exact: true
    }),
  competingCompaniesInput: (page: Page) =>
    page.locator('input[name="Sponsorship_Reason__c"]'),
  restrictedAreaInput: (page: Page) =>
    page.locator('input[name="Restricted_Area_New__c"]'),
  nonCompeteRestrictedForCombobox: (page: Page) =>
    page.getByRole("combobox", {
      name: "Non Compete Restricted For",
      exact: true
    }),
  nonSolicitBusinessRestrictedForCombobox: (page: Page) =>
    page.getByRole("combobox", {
      name: "Non Solicit of Business Restricted For",
      exact: true
    }),
  nonSolicitEmployeesRestrictedForCombobox: (page: Page) =>
    page.getByRole("combobox", {
      name: "Non Solicit of Employees Restricted For",
      exact: true
    }),
  contractValidationAlerts: (page: Page) => page.getByRole("alert"),
  previewButton: (page: Page) =>
    page.getByRole("button", { name: /^preview$/i }),
  previewApplicationHeading: (page: Page) =>
    page.getByRole("heading", {
      name: "Preview Application",
      exact: true
    }),
  previewConfirmButton: (page: Page) =>
    page.getByRole("button", { name: /^CONFIRM(?:\s+Next Icon)?$/i }),
  disclaimerCheckbox: (page: Page) =>
    page.locator("input.disclaimer-checkbox[type='checkbox']"),
  disclaimerConfirmButton: (container: Locator) =>
    container
      .locator("button.colored-button.right-btn")
      .filter({ hasText: /CONFIRM/i }),
  confirmationMessage: (page: Page) =>
    page.getByText(/Service request \d+ has been successfully confirmed/i),
  confirmationOkButton: (container: Locator) =>
    container
      .locator("button.slds-button.slds-button_brand")
      .filter({ hasText: /^Ok$/i }),
  uploadDocumentsPageUrl: /\/upload-documents(?:[/?#]|$)/,
  uploadDocumentRows: (page: Page) => page.locator("div.doc-wrapper:visible"),
  portalLoadingSpinner: (page: Page) =>
    page.locator("c-portal-spinner.dmcc-spinner:visible"),
  employeeDetailsLoadingOverlay: (page: Page) =>
    page.locator("c-services-key-details .overlay:visible"),
  fileInputInContainer: (container: Locator) =>
    container.locator("input[type='file']"),
  uploadFilesDialog: (page: Page) =>
    page.getByRole("dialog").filter({ hasText: "Upload Files" }),
  uploadFilesDialogDoneButton: (container: Locator) =>
    container.getByRole("button", { name: "Done", exact: true }),
  saveAndNextButton: (page: Page) =>
    page.getByRole("button", { name: /save\s*&\s*next/i }),
  paymentAndSubmissionPageUrl: /\/pay-and-submit(?:[/?#]|$)/,
  payAndSubmitButton: (container: Page | Locator) =>
    container.getByRole("button", { name: "PAY AND SUBMIT", exact: true }),
  paymentConfirmationDialog: (page: Page) =>
    page.getByRole("dialog", { name: "Confirm Before Payment", exact: true }),
  proceedToPayButton: (container: Locator) =>
    container.getByRole("button", { name: "PROCEED TO PAY", exact: true }),
  paymentSuccessfulMessage: (page: Page) =>
    page.getByText(/Payment Successful/i),
  popupOkButton: (container: Locator) =>
    container
      .locator("button.colored-button")
      .filter({ hasText: /^OK$/i }),
  serviceRequestPageUrl: /\/service-request\//,
  activeServiceRequestStatus: (page: Page) =>
    page.locator(
      "ol.slds-progress__list li.slds-progress__item.slds-is-active p.slds-progress__title"
    ),
  jobTitleSearch: (page: Page) => page.getByPlaceholder("Search..."),
  jobSuggestions: (page: Page) =>
    page.locator(".dropdown .dropdown-item:not(.show-more)"),
  jobSuggestionByTitle: (page: Page, title: string) =>
    page
      .locator(".dropdown .dropdown-item:not(.show-more)")
      .filter({ has: page.getByText(title, { exact: true }) }),
  employmentDropdownButtons: (page: Page) => ({
    "Executive Status": page.locator('button[name="Executive_Status__c"]'),
    "Day of Salary Transfer": page.locator(
      'button[name="Day_of_salary_transfers__c"]'
    ),
    "Accommodation Provided": page.locator(
      'button[name="Accommodation_provided__c"]'
    ),
    "Commission Provided": page.locator(
      'button[name="Commission_Provided__c"]'
    ),
    "Children School Provided": page.locator(
      'button[name="Children_School_Provided__c"]'
    ),
    "Telephone Provided": page.locator(
      'button[name="Telephone_Provided__c"]'
    ),
    "Ticket Provided": page.locator('button[name="Ticket_Provided__c"]'),
    "Transport Provided": page.locator(
      'button[name="Transport_Provided__c"]'
    )
  }),
  basicMonthlySalary: (page: Page) =>
    page.locator('input[name="Basic_Monthly_Salary_Dhs__c"]'),
  employmentDropdownListbox: (page: Page, listboxId: string) =>
    page.locator(`[id="${escapeAttributeValue(listboxId)}"]`),
  employmentNextButton: (page: Page) =>
    page.getByRole("button", { name: /^next$/i }),
  nextButton: (page: Page) =>
    page.getByRole("button", {
      name: /^NEXT(?:\s+Next Icon)?$/i
    })
} as const;
