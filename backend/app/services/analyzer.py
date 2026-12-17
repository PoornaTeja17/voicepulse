import re
import nltk

from nltk.corpus import stopwords
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.cluster import KMeans

from backend.app.database import SessionLocal
from backend.app.models import Complaint


CUSTOM_STOPWORDS = {
    "would", "could", "also", "told", "said",
    "get", "got", "one", "back", "time",
    "called", "company", "please", "still",
    "xxxx", "xx", "xxx"
}


def download_nltk_data():
    try:
        stopwords.words("english")
    except LookupError:
        nltk.download("stopwords", quiet=True)


def clean_text(text):
    text = text.lower()
    text = re.sub(r"http\S+|www\S+", " ", text)
    text = re.sub(r"\bx{2,}\b", " ", text)
    text = re.sub(r"[^a-z\s]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def analyze_complaints(n_clusters=6):
    download_nltk_data()
    db = SessionLocal()

    try:
        complaints = db.query(Complaint).all()

        texts = [
            clean_text(complaint.narrative)
            for complaint in complaints
        ]

        if len(texts) < n_clusters:
            return {"error": "Not enough complaints to cluster."}

        all_stopwords = (
            set(stopwords.words("english")) | CUSTOM_STOPWORDS
        )

        vectorizer = TfidfVectorizer(
            stop_words=list(all_stopwords),
            max_features=3000,
            ngram_range=(1, 2),
            min_df=3,
            max_df=0.90
        )

        matrix = vectorizer.fit_transform(texts)

        model = KMeans(
            n_clusters=n_clusters,
            random_state=42,
            n_init=10
        )

        labels = model.fit_predict(matrix)

        # Save each complaint's cluster assignment
        for complaint, label in zip(complaints, labels):
            complaint.cluster_id = int(label)

        db.commit()

        feature_names = vectorizer.get_feature_names_out()
        results = []

        for cluster_id in range(n_clusters):
            center = model.cluster_centers_[cluster_id]
            top_indices = center.argsort()[-10:][::-1]

            keywords = [
                feature_names[index]
                for index in top_indices
            ]

            count = int((labels == cluster_id).sum())

            results.append({
                "cluster_id": cluster_id,
                "complaint_count": count,
                "keywords": keywords
            })

        results.sort(
            key=lambda item: item["complaint_count"],
            reverse=True
        )

        return {
            "total_complaints_analyzed": len(texts),
            "number_of_clusters": n_clusters,
            "saved_assignments": len(labels),
            "clusters": results
        }

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":
    import json
    print(json.dumps(analyze_complaints(), indent=2))
