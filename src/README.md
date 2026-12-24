# Selected implementation

[Back to project](../README.md)

The following actual server-side JavaScript Script Includes were extracted from the final scoped application update-set export. They retain the application logic and depend on ServiceNow's runtime APIs, application tables and roles. They are not standalone Node.js programs and are not a complete installation package.

| Script Include | Responsibility |
|---|---|
| [CKInterventionIntelligence.js](script-includes/CKInterventionIntelligence.js) | Active asset and direct relationship lookup, rolling complaint window and intervention threshold |
| [CKRecurrenceIntelligence.js](script-includes/CKRecurrenceIntelligence.js) | Prior repair matching, recurrence-event deduplication and second-recurrence assessment condition |
| [CKComplaintSimilarity.js](script-includes/CKComplaintSimilarity.js) | Native semantic similarity prediction, score and business-rule eligibility filtering, review result |

Only the script text is included, without enclosing platform XML, record metadata or instance-specific record IDs. No executable deployment or runtime test was performed outside the original ServiceNow environment.
