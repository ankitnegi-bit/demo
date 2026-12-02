import {
  World,
  IWorldOptions,
  setWorldConstructor
} from "@cucumber/cucumber";

import {
  Browser,
  BrowserContext,
  Page
} from "playwright";
import type { EmployeeResidencePermitApplicationData } from "./employee_residence_permit_data";

export class CustomWorld extends World {

  browser!: Browser;
  context!: BrowserContext;
  page!: Page;
  videoDirectory?: string;
  newPermitTab?: Page;
  applicantContactExpected?: "existing" | "new";
  applicantLookupOutcome?: "existing" | "new";
  applicantTestPassportNumber?: string;
  applicantTestNationality?: string;
  personalDetailsData?: {
    firstNameEnglish: string;
    lastNameEnglish: string;
    fatherName: string;
    motherName: string;
  };
  personalDetailsLanguages?: string[];
  personalDetailsReligion?: string;
  personalDetailsHighestQualification?: string;
  employeeApplicantPassportNumber?: string;
  employeeApplicantNationality?: string;
  employeeServiceRequestNumber?: string;
  employeeResidencePermitDataFilePath?: string;
  employeePersonalDetailsData?: {
    firstNameEnglish: string;
    lastNameEnglish: string;
    fatherName: string;
    motherName: string;
  };
  employeeResidencePermitData: Partial<EmployeeResidencePermitApplicationData> = {};
  traceStarted = false;

  constructor(options: IWorldOptions) {
    super(options);
  }

}

setWorldConstructor(CustomWorld);