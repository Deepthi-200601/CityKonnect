# Backup and deployment notes

[Back to project](../README.md)

CityKonnect was backed up from the original hackathon instance using ServiceNow exports. This public portfolio is deliberately distinct from a full deployment package and from a native ServiceNow Studio Git source-control repository.

## Preserved export inventory

| Private archive item | Verified contents |
|---|---|
| Main application XML | 1,408 customer update entries; two equivalent exports contain the same named updates and payloads |
| Predictive Intelligence update set | 45 customer updates, including classification/similarity definitions, ML Solution records and model-related records |
| Four Now Assist skill update sets | 54 customer updates each |
| AI Training Data XML and CSV | Same 360 synthetic examples in two formats |
| Eight table-definition XML exports | One table definition per file, not the operational records from those tables |

In total, 17 backup files were preserved, including the equivalent main application exports. The eight `sys_db_object` files describe tables; they do not include the data rows within those tables. The other seven custom tables' operational/sample records, full attachments and external instance references are not separately preserved in this archive. The original application files list showed 3,259 entries; the application publish exported 1,408 customer updates. These count different kinds of records and cannot be equated.

## Environment dependencies

- A compatible ServiceNow instance and licenses/entitlements for used capabilities.
- Scoped application `x_snc_citykonnect`, original version 1.0.0.
- Field Service Management (`com.snc.work_management`), including its required dependency services and Task schema.
- Predictive Intelligence, Now Assist Skill Kit, Service Portal, Now Mobile and Platform Analytics capabilities as used during the hackathon.
- Target instance users, groups, departments, roles, sample infrastructure/operational records and permitted scope access.

The exact release and all plugin versions were not confirmed. The team installed FSM; other listed capabilities were already accessible in the provided environment.

## Restoration outline

For an authorized restore, use a compatible non-production instance, review dependencies, import the original application update set, preview/resolve conflicts before committing, restore the separate AI configuration packages as appropriate, then import permitted synthetic/reference data. Revalidate cross-scope access, flows, approvals, Now Assist activation/references, Predictive Intelligence model availability or retraining, routes, attachments and security. Validate the complete process in the target instance before use.

Update sets primarily transport configuration. They do not automatically preserve every application data record or guarantee that trained AI models, instance-specific references or skill activation are portable. The exported model states and skill status flags must be verified after migration. No claim of one-click installation or successful target restore is made.

## Official ServiceNow references

- [Publish applications to an update set](https://www.servicenow.com/docs/r/application-development/t_PublishApplicationsToAnUpdateSet.html)
- [Application deployment](https://www.servicenow.com/docs/r/application-development/deploy-your-app.html)
- [Studio source control integration](https://www.servicenow.com/docs/r/application-development/servicenow-studio-classic/source-control-integration.html)
- [Export and import XML files](https://www.servicenow.com/docs/r/platform-administration/table-administration-and-data-management/c_ExportAndImportXMLFiles.html)
- [Predictive Intelligence solution updates](https://www.servicenow.com/docs/r/intelligent-experiences/predictive-intelligence/implement-iterative-solution-updates.html)
