# AI and intelligence

[Back to project](../README.md)

CityKonnect combines native ServiceNow predictive and generative AI with deterministic rules. The separate Predictive Intelligence export contains classification and similarity definitions and three ML Solution records (two active completed solutions and one inactive completed classification version). Configuration and model metadata are evidence of the implementation; this repository does not distribute ServiceNow's trained model binaries.

## Predictive Intelligence

### Complaint classification

- Training table: `x_snc_citykonnect_ai_training_data`.
- Output: `category`.
- Final active completed solution input: `short_description`.
- An earlier inactive completed version used both short description and description.
- Six balanced categories, 60 synthetic examples per class (360 total).
- The AI-suggested category remains separate from the confirmed case category. The application supports human confirmation and routing validation.

The [training dataset](../data/complaint-training-data.csv) is the project team's original synthetic CSV export.

### Semantic similarity and duplicate protection

The active completed similarity solution uses Civic Case records. The [CKComplaintSimilarity](../src/script-includes/CKComplaintSimilarity.js) Script Include calls the active native similarity solution with complaint text and requests up to ten predictions. It checks candidate confidence, category, asset, priority, lifecycle state, source and duplicate state before returning a potential match for review.

The reviewed diagnostic logic applies an 80-point minimum score and protects high-priority cases from its eligibility path. It returns potential duplicate evidence rather than automatically marking a record as a duplicate. Separate application rules provide the duplicate safeguard.

## Now Assist Skill Kit

| Custom skill | Intended function | Human control |
|---|---|---|
| CityKonnect Civic Case Summarization | Summarizes case information, history and evidence | Staff review |
| CityKonnect Citizen Response | Drafts citizen-friendly status/resolution communication | Staff review before communication |
| CityKonnect Intervention Advisor | Suggests possible failure patterns and coordinated interventions from evidence | Department-head review |
| CityKonnect Resolution Advisor | Suggests deeper assessments and corrective actions using recurrence and repair history | Department-head review |

Each skill was exported separately through Skill Kit, with 54 customer update entries per export. The skill-configuration records are marked inactive in the exported snapshot while associated status records are active; therefore a receiving instance must verify activation and referenced resources before use. The final demonstration shows advisory usage during the hackathon, not proof that all four are deployable in every target environment.

## USP 1 — Infrastructure Intervention Intelligence

The [CKInterventionIntelligence](../src/script-includes/CKInterventionIntelligence.js) server-side diagnostic evaluates qualifying evidence:

1. Require an active primary civic asset.
2. Resolve active direct asset relationships of type depends_on, affects or connected_to.
3. Search the rolling 30-day complaint window.
4. Retain eligible lifecycle states, citizen reports or scheduled inspection sources, and five specific service categories; exclude cases linked as duplicates.
5. Detect whether at least three qualifying complaints exist.
6. The broader intervention workflow records recommendation and evidence, supports AI-generated advisory text, and routes the proposal for department-head approval and follow-up.

This is rule-based aggregation, not an assertion that a generative model has proven a physical infrastructure root cause.

## USP 2 — Resolution Effectiveness Intelligence

The [CKRecurrenceIntelligence](../src/script-includes/CKRecurrenceIntelligence.js) diagnostic evaluates a newly reported complaint against prior repairs:

1. Validate eligible sources, category, asset, duplicate status and complaint timestamp.
2. Match a previous qualifying repair for the same asset and category, resolved within the preceding 30 days.
3. Use a distinct repair-cycle event key so that an already recorded recurrence is not counted again.
4. Check the previous repair remains resolved/closed and reconcile its earlier recurrence history.
5. Determine the next recurrence count; a count of two or more indicates assessment is required.
6. The broader resolution monitoring workflow retains events and supports human-approved assessment and corrective action. Citizen disputes provide an additional follow-up pathway.

No model-accuracy percentage, city-wide effectiveness measurement or production impact figure is asserted.
