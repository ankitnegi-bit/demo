import { mkdirSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import path from "node:path";

export interface EmployeeResidencePermitApplicationData {
  personalDetails: {
    title: string;
    firstNameEnglish: string;
    lastNameEnglish: string;
    fathersName: string;
    mothersName: string;
    religion: string;
    maritalStatus: string;
    languagesSpoken: string;
    highestQualification: string;
  };
  passportDetails: {
    passportNumber: string;
    passportType: string;
    placeOfIssue: string;
    passportIssueDate: string;
    passportExpiryDate: string;
    fullNameAsPerPassport: string;
    gender: string;
    dateOfBirth: string;
    nationality: string;
    countryOfBirth: string;
    placeOfBirth: string;
  };
  communicationDetails: {
    employeeEmailId: string;
    employeeMobileNumber: string;
    employeeHomeCountryAddressLine1: string;
    homeCountry: string;
    homeCity: string;
    correspondenceEmailId: string;
    correspondenceMobileNumber: string;
  };
  visaDetails: {
    visaValidityPeriod: string;
    medicalFitnessTestType: string;
    applicationPriority: string;
    isEmployeeCurrentlyInsideUAE: string;
  };
  employmentDetails: {
    jobTitle: string;
    executiveStatus: string;
    dayOfSalaryTransfer: string;
    basicMonthlySalary: string;
    accommodationProvided: string;
    accommodationType: string;
    commissionProvided: string;
    childrenSchoolProvided: string;
    telephoneProvided: string;
    ticketProvided: string;
    transportProvided: string;
  };
  contractDetails: {
    contractSignatureMethod: string;
    contractStartDate: string;
    continuousEmploymentDate: string;
    noticeDuringProbationPeriodInDays: number;
    probationPeriodInMonths: number;
    disciplinaryProcedure: string;
    grievanceProcedure: string;
    salaryPaymentMethod: string;
    numberOfWorkingDaysPerWeek: number;
    numberOfAnnualLeaveCalendarDays: number;
    noticePeriodInDays: number;
    employeeCodeOfConduct: string;
    undertakingForNonCompetition: string;
  };
}

export async function saveEmployeeResidencePermitData(
  data: EmployeeResidencePermitApplicationData
): Promise<string> {
  const dir = path.resolve(
    process.cwd(),
    "artifacts",
    "generated-data"
  );
  const filePath = path.resolve(dir, "new_employee_residence_permit.json");
  mkdirSync(dir, { recursive: true });
  await writeFile(filePath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  return filePath;
}
