# CityKonnect — Intelligent Civic Issue Management

**From Complaint to Cure**

An asset-centric civic issue management application built on the ServiceNow platform by **Team IntelliNow, Vignana Bharathi Institute of Technology (VBIT)** during the **KPMG × ServiceNow HackNow 2026 Top-50 build phase**.

CityKonnect connects citizen reporting, proactive infrastructure inspections, intelligent complaint triage, departmental workflows and evidence-supported field repairs. It goes beyond closing individual tickets: it uses the history of civic assets to identify recurring infrastructure problems and evaluate whether earlier repairs have actually held.

[**Watch the final hackathon demonstration (10 minutes)**](https://drive.google.com/file/d/1rV0ne-L_WXpBZfUWoon_hq3gogHKSDJa/view?usp=sharing) · [Technical architecture](docs/architecture.md) · [Selected implementation](src/README.md) · [AI capabilities](docs/ai-and-intelligence.md)

## The problem

Repeated potholes, drainage blockages, non-functioning streetlights, waste issues and water supply faults can be treated as disconnected complaints. Closing a ticket does not necessarily establish that the underlying asset is repaired effectively. Fragmented reporting, manual triage and limited visibility into recurrence make coordinated intervention difficult.

CityKonnect centers the workflow on a persistent **Civic Asset** record, linking complaints, repair history, related infrastructure, inspections and follow-up actions.

## Two core innovations

![Two CityKonnect innovations, from the submitted demonstration](assets/two-innovation-loops.jpg)

| Infrastructure Intervention Intelligence | Resolution Effectiveness Intelligence |
|---|---|
| Identifies repeated qualifying complaints against a primary civic asset or its directly linked assets. | Identifies qualifying complaints recurring on the same asset and in the same category after a prior resolution. |
| Evaluates a rolling 30-day window; three or more qualifying complaints trigger the intervention recommendation pathway. | Tracks distinct repair-cycle recurrences within a 30-day monitoring window; a second qualifying recurrence can trigger a resolution assessment. |
| Consolidated evidence, AI-assisted intervention advice and department-head approval guide coordinated follow-up. | Recurrence evidence, AI-assisted resolution advice and human approval guide corrective repair and deeper assessment. |

The intelligence engines use explicit, auditable eligibility rules; predictive and generative AI support rather than replace human decisions.

## Application lifecycle

1. **Proactive inspection and citizen intake** — scheduled asset inspections and citizen complaints with supporting attachments.
2. **Asset linking and intelligent triage** — persistent civic asset association, category prediction, human confirmation and duplicate safeguards.
3. **Routing and prioritization** — department-based assignment, severity and SLA tracking.
4. **Field Service Management** — work orders and work order tasks, field evidence and status synchronization.
5. **Resolution and citizen dispute** — evidence-supported completion with a follow-up pathway when repair is challenged.
6. **Infrastructure intelligence** — recurring complaint detection and coordinated intervention review.
7. **Resolution intelligence** — repair-cycle recurrence monitoring and resolution assessments.
8. **Operational oversight** — role-specific access, dashboards and SLA escalation.

## Technology

| ServiceNow capability | Application use |
|---|---|
| App Engine / scoped application | Custom data model, server-side JavaScript, forms and UI actions |
| Workflow Studio / Flow Designer | Routing, approvals, FSM integration and escalation |
| Field Service Management (FSM) | Work orders, task assignment, inspections and field repair |
| Predictive Intelligence | Complaint classification and semantic similarity |
| Now Assist Skill Kit | Four custom generative AI skills for staff review |
| Service Portal / Now Mobile | Citizen-facing service experiences and mobile configuration |
| Platform Analytics | Civic case and operational oversight dashboards |
| ACLs and role-based security | Authorized access and record-level safeguards |

## Demonstration highlights

<table>
<tr>
<td width="50%"><img src="assets/citizen-report.jpg" alt="Citizen ticket with drainage issue and attachment" width="100%"><br><strong>Citizen complaint and attachment</strong></td>
<td width="50%"><img src="assets/intervention-approval.jpg" alt="Approved intervention for three qualifying complaints" width="100%"><br><strong>Infrastructure intervention approval</strong></td>
</tr>
<tr>
<td colspan="2"><img src="assets/civic-analytics.jpg" alt="CityKonnect civic issue analytics dashboard" width="100%"><br><strong>Operational analytics</strong></td>
</tr>
</table>

Screenshots are frames from the team's final demonstration, using the hackathon's test environment and sample records.

## Technical evidence

The archived scoped application export contains **1,408 customer update entries**, including eight custom table definitions, 13 flow entries, 21 Script Include entries, 24 Business Rule entries and 134 access-control entries. These are export entries, not counts of distinct executable or active objects.

The separate AI backups contain **two completed active Predictive Intelligence solutions**, four Now Assist skill update sets, and a balanced synthetic classification dataset of **360 examples across six categories**.

| Explore | Contents |
|---|---|
| [Technical architecture](docs/architecture.md) | ServiceNow component relationships, data model and implementation inventory |
| [AI & intelligence engines](docs/ai-and-intelligence.md) | Classification, semantic similarity, four custom skills and both USP algorithms |
| [Selected source code](src/README.md) | Three actual server-side Script Includes extracted from the application backup |
| [Training dataset](data/README.md) | Original synthetic training dataset and class distribution |
| [Validation & limitations](docs/validation.md) | Recorded demonstrations, QA checkpoints and known boundaries |
| [Backup & deployment notes](docs/backup-and-deployment.md) | Export inventory, dependencies and restoration limitations |

## Team IntelliNow

A five-member collaborative project from VBIT. Final build responsibilities:

| Member | Contribution |
|---|---|
| **Deepthi Priya Battula — Team Lead** | Solution architecture, both intelligence engines, Predictive Intelligence, four Now Assist skills, backend security and integration |
| Allaka Haindhavi | Analytics, SLA configuration, QA and documentation |
| Bogapurapu Anjali | Citizen portal, UI/UX, mobile and inspection interfaces |
| Dontham Varshitha | Synthetic data, configuration and test support |
| Adidala Nidvitha | Workflow automation, FSM, inspections and citizen disputes |

## Repository status

This is a project portfolio and selected implementation archive, not a standalone web application or a complete native ServiceNow source-control export. Running CityKonnect requires a compatible, appropriately licensed ServiceNow instance, dependencies and environment-specific configuration. Full original instance backups, operational records, model binaries and platform metadata are not distributed here. No real-world municipal deployment or measured production impact is claimed.
