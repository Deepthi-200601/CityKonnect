# Technical architecture

[Back to project](../README.md)

CityKonnect is a ServiceNow scoped application (`x_snc_citykonnect`, version 1.0.0). The persistent civic asset record connects independent complaints to infrastructure history. The following diagram reconstructs the application architecture from the backed-up configuration, implementation records and final demonstration.

```mermaid
flowchart TD
    C[Citizen reporting and attachments] --> Q[Civic Case]
    I[Scheduled asset inspection] --> Q
    A[Civic Asset and related asset network] <--> Q
    Q --> ML[Predictive Intelligence]
    ML --> H[Human category confirmation and guarded duplicate review]
    H --> R[Priority, department routing and SLA]
    R --> FSM[FSM work order and task]
    FSM --> V[Evidence-supported resolution]
    V --> A
    V --> D[Citizen dispute and recurrence monitoring]
    A --> U1[Infrastructure Intervention Intelligence]
    D --> U2[Resolution Effectiveness Intelligence]
    U1 --> P[Intervention recommendation and evidence]
    U2 --> S[Resolution assessment and recurrence evidence]
    P --> A1[Department-head review and approval]
    S --> A1
    AI[Now Assist advisory skills] -.-> P
    AI -.-> S
    AI -.-> Q
    A1 --> R
    Q --> PA[Platform Analytics and SLA oversight]
    V --> PA
```

## Application data model

The eight custom tables are confirmed in the application export and eight separate table-definition XML files. Civic Case extends Task. Names below omit the common scope prefix `x_snc_citykonnect_`.

| Table | Purpose | Selected relationships from the exported dictionary |
|---|---|---|
| `civic_asset` | Persistent infrastructure identity, ownership and inspection context | Location and department |
| `civic_case` | Citizen or inspection-generated issue and repair lifecycle | Civic Asset, reported-by user, duplicate/recurrence case, resolution assessment |
| `related_asset` | Direct relationships between infrastructure assets | Source Asset, Related Asset |
| `intervention_recommendation` | Coordinated recommendation, approval and follow-up | Primary Asset, department, approver, follow-up case |
| `intervention_evidence` | Case evidence supporting a recommendation | Recommendation, Civic Case, Civic Asset |
| `recurrence_event` | Distinct repair-cycle recurrence history | Root Case, Previous Case, Trigger Case, Civic Asset |
| `resolution_assessment` | Repair-effectiveness review and corrective action | Recurrence Event, Root/Trigger Case, Civic Asset, department, approver, follow-up case |
| `ai_training_data` | Synthetic examples for complaint classification | Category, short description and description |

## Server-side execution

- Business Rules enforce validation, state transitions, duplicate safeguards, priority, secure citizen updates and lifecycle triggers.
- Script Includes encapsulate reusable asset intelligence, recurrence processing, similarity checks, assignment, intervention and assessment generation.
- Flows coordinate routing, approvals, synchronization with field work, SLA escalation, citizen dispute processing and Now Assist actions.
- UI Actions expose case summarization, citizen response drafting, similar-complaint review, intervention advice and resolution advice.
- Scheduled Script Executions support time-based automation, including inspection scheduling.
- ACLs, role mappings and scope permissions constrain access. Human review applies before approval or citizen-facing communication.

## Export inventory

| Exported record type | Entries |
|---|---:|
| Table | 8 |
| Dictionary | 110 |
| Business Rule | 24 |
| Script Include | 21 |
| Flow | 13 |
| Scheduled Script Execution | 8 |
| UI Action | 5 |
| Access Control | 134 |
| Role | 7 |
| SLA Definition | 5 |
| Portal Widget | 3 |
| Platform Analytics Dashboard | 2 |
| Platform Analytics Visualization | 15 |
| Now Assist Skill Config | 4 |

These counts describe the main update-set snapshot, not necessarily unique active objects. They include historical/deletion entries and do not represent an exhaustive inventory of the 1,408 customer updates.
