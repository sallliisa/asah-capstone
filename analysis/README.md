# Operational analysis

The [executed notebook](notebooks/operations-analysis.ipynb) and [output report](report.json) are available for review. Run the [model generator and training commands](../services/models/README.md) to reproduce the analysis. Open
notebooks/operations-analysis.ipynb with that pinned Python environment. Its output report is `report.json`. The notebook covers pending activities, settled
income/expense changes, and tenant attention. It uses the same synthetic
histories and model artifact as the model workstream.

All findings are synthetic and dated June 2026. Reference cash totals are
checked through a separate SQLite query. Recommendations link their period and
source activity IDs. These are not claims about current app operations.

The June 2026 report records 36 overdue rent occurrences and routine cleaning as the largest expense category (Rp 338,390,000). It includes eight grade C examples with activity IDs for review. Inspect the [dashboard](https://capstone.southneuhof.tech/dashboard) to see the same operational indicators calculated from the current app database. The synthetic report uses a separate dataset.
