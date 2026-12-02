export const employeeServicesLocators = {
  employeeServicesURL: "https://portaluat.dmcc.ae/apex/VF_EmployeeServices",
  employeeServicesPath: /\/apex\/VF_EmployeeServices\/?$/,
  employeeResidencePermits: /Employee residence permits\s*\(visa\)/i,
  applyForNewEmployeeResidencePermit: /Apply for new employee residence permit\s*\(visa\)/i,
  newEmployeeResidencePermit: /New Employee Residence Permit/i
} as const;