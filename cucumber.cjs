module.exports = {
  default: {
    paths: ["e2e/features/**/*.feature"],
    require: ["support/**/*.ts", "e2e/step_Definitions/**/*.ts"],
    requireModule: ["tsx/cjs"],
    tags: "not @skip",
    format: ["progress", "html:artifacts/reports/cucumber-report.html"],
    publishQuiet: true
  }
};
