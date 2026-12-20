# Kos model service

This service serves the tenant review priority model and the Indonesian intent classifier for the Kos De Mansion owner. Before this app, the owner checked tenant payment and repair history manually from paper records without automated prioritization or question routing.

Use Python 3.11 and uv. The lock file pins the environment. Training stays
outside app startup and uses one CPU thread.

```sh
uv sync --frozen
uv run pytest
uv run kos-generate
uv run kos-train
```

Run these commands from services/models. The committed `tenant-data.tar.gz`
contains the generated tenant dataset. To extract it, run:

```sh
mkdir -p data
tar -xzf tenant-data.tar.gz -C data
```

The trained model artifacts and SHA-256 checksums are hosted on [Google Drive](https://drive.google.com/drive/folders/1IgDBstorQ6hlxoqpbwCmxwocTbK7lida?usp=sharing)
(`tenant-detector.joblib`, `tenant-detector.sha256`, `intent-classifier.joblib`,
and `intent-classifier.sha256`). Download them into `services/models/artifacts/`
to load the reviewed models locally without retraining. The generator, lock file,
manifest in evaluation.json, and seed reproduce the dataset. No tenant records
from the app are used.

Read [the data dictionary](data-dictionary.md) for fields and partitions.

The raw histories contain fictional tenants, room links, coverage, event dates,
work state, payment state, and label review evidence. Plans contain the expected
monthly rent occurrences. Snapshots contain compact inputs, eligibility reasons,
features, and separate priority labels. Related room groups remain in one split.
IDs and room names are not features. These labels express synthetic owner review
priorities. They are not evidence of tenant fault or real-world accuracy.

A shared feature calculator serves training and HTTP inference. The notebook
loads its saved experiment report. It does not contain another feature formula.

## Serve

Run `uv sync --frozen` from `services/models` and download both artifacts and their checksums. Use a private token specific to the local model service. On Linux, these commands load both reviewed artifacts:

```sh
export MODEL_SERVICE_TOKEN="$(openssl rand -hex 32)"
export TENANT_MODEL_PATH=artifacts/tenant-detector.joblib
export TENANT_MODEL_SHA256="$(cat artifacts/tenant-detector.sha256)"
export INTENT_MODEL_PATH=artifacts/intent-classifier.joblib
export INTENT_MODEL_SHA256="$(cat artifacts/intent-classifier.sha256)"
uv run uvicorn kos_models.server:app --host 127.0.0.1 --port 5195 --workers 1
```

Use the same token in `apps/api/.env` and set `MODEL_SERVICE_URL=http://127.0.0.1:5195`. The following calls use the token in the serving shell or another shell where it is set.

```sh
curl --fail --silent --show-error http://127.0.0.1:5195/health \
  -H "Authorization: Bearer $MODEL_SERVICE_TOKEN"
curl --fail --silent --show-error http://127.0.0.1:5195/intent/classify \
  -H "Authorization: Bearer $MODEL_SERVICE_TOKEN" \
  -H "Content-Type: application/json" \
  --data '{"question":"Berapa total pengeluaran perbaikan bulan ini?"}'
```

GET /health and POST /tenant-detector/score require the bearer token. The score
route accepts featureVersion tenant-v1 and at most 25 tenant inputs. It returns
eligibility, source facts, feature values, model version, expected grade index, and grade.
Unknown coverage returns no score. The service has no database credentials.
The deployed API connects to the FastAPI process over the local loopback
interface with its service token. The former public model host is retired.
Use the hosted dashboard and chatbot to exercise the model integration.

## Evaluation

Read [the evaluation](evaluation.json) and [the model card](model-card.md).
`kos-train` checks the generated snapshot hash, fits the approved boosted-tree
model, and writes the artifact and checksum. The reviewed grade cutoffs come
from validation and the known cases. The paired comparison uses two fresh
synthetic test sets. Retain the earlier report after each revision.

## Intent classifier

Run `uv run kos-train-intent` to build the Indonesian router and its report. Read
intent-model-card.md and intent-evaluation.json for all-class metrics, accepted
coverage, error examples, and limits. The original intent dataset contains 1,000
synthetic examples split by whole template groups. The natural dataset adds
handwritten training and validation questions. The frozen test has 114
handwritten questions.

The serving commands above load the intent classifier. POST
/intent/classify accepts one question and requires the same bearer token.
It returns a routed intent, out-of-scope result, or uncertainty. The app owns
private document selection and permission checks. The service has no source
store or app database credential. Deployment templates are in ../../deploy.
