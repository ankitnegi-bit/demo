import {
  existsSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync
} from "node:fs";
import path from "node:path";
import type { EmployeeResidencePermitApplicationData } from "./employee_residence_permit_data";

type CompletedEmployeeResidencePermitData =
  EmployeeResidencePermitApplicationData & {
    serviceRequestNumber: string;
    confirmedAt: string;
  };

export function saveServiceRequestData(
  filePath: string,
  serviceRequestNumber: string
): string {
  const data: CompletedEmployeeResidencePermitData = JSON.parse(
    readFileSync(filePath, "utf8")
  );
  data.serviceRequestNumber = serviceRequestNumber;
  data.confirmedAt = new Date().toISOString();
  writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`, "utf8");

  const renamedFilePath = path.join(
    path.dirname(filePath),
    `SR_${serviceRequestNumber}.json`
  );
  if (existsSync(renamedFilePath)) {
    rmSync(renamedFilePath);
  }
  renameSync(filePath, renamedFilePath);
  return renamedFilePath;
}
