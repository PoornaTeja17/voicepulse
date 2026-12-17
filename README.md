# VoicePulse — Customer Voice Intelligence

VoicePulse is a customer complaint analytics platform that uses NLP and machine learning to identify recurring themes in consumer complaints.

## Features
- Complaint data ingestion into SQLite
- Text preprocessing using Python and NLTK
- TF-IDF text vectorization
- K-Means clustering
- Complaint product and issue analysis
- Interactive React dashboard
- Cluster-level complaint exploration

## Tech Stack

**Backend:** Python, FastAPI, SQLite, SQLAlchemy, Pandas, Scikit-learn, NLTK

**Frontend:** React, TypeScript, Vite, Recharts, CSS

## Dataset

Source: U.S. Consumer Financial Protection Bureau (CFPB)

https://www.consumerfinance.gov/data-research/consumer-complaints/

The local sample contains 10,000 historical complaint narratives covering March 19, 2015, through April 30, 2018.

The dataset and SQLite database are excluded from this repository.

Place a prepared CSV file at `data/voicepulse_sample.csv` with these columns:

- Date received
- Product
- Issue
- Consumer complaint narrative

## Run Locally

### 1. Clone the repository

    git clone <your-repository-url>
    cd voicepulse

### 2. Set up Python

    python3 -m venv venv
    source venv/bin/activate
    pip install -r requirements.txt

### 3. Prepare and import the dataset

Place the prepared CSV at `data/voicepulse_sample.csv`, then run:

    python -m backend.app.ingest

### 4. Run NLP analysis

    python -m backend.app.services.analyzer

### 5. Start the backend

    python -m uvicorn backend.app.main:app --reload

API documentation: http://127.0.0.1:8000/docs

### 6. Start the frontend

Open another terminal:

    cd frontend
    npm install
    npm run dev

Dashboard: http://localhost:5173

## API Endpoints

| Endpoint | Description |
|---|---|
| GET /health | Backend health check |
| GET /api/overview | Complaint totals |
| GET /api/products | Product distribution |
| GET /api/clusters | Discovered complaint themes |
| GET /api/issues | Most reported issues |
| GET /api/clusters/{cluster_id}/complaints | Complaint examples |

## Methodology and Limitations

- TF-IDF converts complaint text into numerical features.
- K-Means groups complaints based on text similarity.
- Six clusters are used in the current exploratory analysis.
- Cluster names are manually interpreted from model keywords, not official CFPB classifications.
- K-Means assigns every complaint to a cluster, even when the fit is imperfect.
- The dataset is historical and is not representative of all consumer experiences.
- Complaint volume alone does not establish company quality or misconduct.

## Privacy

Complaint narratives may contain personal information. Basic pattern-based masking does not guarantee complete anonymization.

The dataset and database are excluded from Git. The complaint-example API is intended for local development and requires additional privacy safeguards before public deployment.

## Project Status

Resume-ready MVP demonstrating data ingestion, NLP, unsupervised machine learning, REST API development, database integration, and interactive data visualization.
