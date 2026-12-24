# Synthetic training data

[Back to project](../README.md)

[complaint-training-data.csv](complaint-training-data.csv) is the original CSV dataset exported from the CityKonnect AI Training Data table. It consists of 360 synthetic complaint examples created for the hackathon, not actual citizen reports.

| Category | Examples |
|---|---:|
| Road Damage | 60 |
| Drainage Issue | 60 |
| Streetlight Issue | 60 |
| Garbage and Sanitation | 60 |
| Water Supply Issue | 60 |
| Other | 60 |
| **Total** | **360** |

The CSV provides category, description and short_description. A separate XML backup of the same rows remains in the private project archive. The active completed classification solution uses short_description as its input and category as its output. Category display labels in the CSV may require mapping to internal choice values when importing into ServiceNow. The file is training evidence, not a benchmark or an accuracy evaluation.
