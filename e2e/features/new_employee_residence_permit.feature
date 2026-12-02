@new-employee-residence-permit
Feature: Create a new employee residence permit service request

  Scenario: Complete and submit the new employee residence permit application
    Given I open the new employee residence permit SR form
    When I identify a new applicant using generated passport details
    And I complete all mandatory Personal Details
    And I complete all mandatory Passport Details
    And I complete all mandatory Communication Details
    And I complete Visa Details for an employee outside the UAE
    When I complete all mandatory Employment Details
    Then the Contract Details tab is displayed
    When I complete all mandatory Contract Details
    And I open the application preview
    Then the Preview Application page is displayed
    When I confirm the application and accept the Disclaimer & Terms
    Then the service request confirmation message is displayed
    And the service request number is saved to a JSON file
    When I acknowledge the confirmation message
    Then the Upload Documents page is displayed
    When I upload all required documents from the test data attachments
    And I save and proceed to Payment and Submission
    Then the Payment and Submission page is displayed
    When I pay and submit the service request
    Then the payment successful message is displayed
    And a screenshot of the Payment Successful popup is saved
    When I acknowledge the payment successful message
    Then the service request page is displayed
    And the service request status is "Submitted"
