module.exports = {
  default: {
    paths: ["e2e/features/new_employee_residence_permit.feature"],
    require: ["support/**/*.ts", "e2e/step_Definitions/**/*.ts"],
    requireModule: ["tsx/cjs"],
    tags: "not @skip",
    format: ["html:artifacts/reports/cucumber-report.html"],
    publishQuiet: true
  }
};
