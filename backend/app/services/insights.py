from sqlalchemy import func, desc

from backend.app.database import SessionLocal
from backend.app.models import Complaint
from backend.app.services.cluster_metadata import CLUSTER_METADATA


def get_overview():
    db = SessionLocal()
    try:
        total = db.query(Complaint).count()
        assigned = db.query(Complaint).filter(
            Complaint.cluster_id.isnot(None)
        ).count()

        return {
            "total_complaints": total,
            "assigned_complaints": assigned,
            "unassigned_complaints": total - assigned
        }
    finally:
        db.close()


def get_product_distribution():
    db = SessionLocal()
    try:
        results = (
            db.query(
                Complaint.product,
                func.count(Complaint.id).label("count")
            )
            .group_by(Complaint.product)
            .order_by(desc("count"))
            .all()
        )

        return [
            {"product": product, "count": count}
            for product, count in results
        ]
    finally:
        db.close()


def get_cluster_distribution():
    db = SessionLocal()
    try:
        results = (
            db.query(
                Complaint.cluster_id,
                func.count(Complaint.id).label("count")
            )
            .filter(Complaint.cluster_id.isnot(None))
            .group_by(Complaint.cluster_id)
            .order_by(desc("count"))
            .all()
        )

        clusters = []

        for cluster_id, count in results:
            metadata = CLUSTER_METADATA.get(
                cluster_id,
                {
                    "name": f"Unmapped Cluster {cluster_id}",
                    "description": "This cluster has not yet been interpreted.",
                    "keywords": []
                }
            )

            clusters.append({
                "cluster_id": cluster_id,
                "name": metadata["name"],
                "description": metadata["description"],
                "keywords": metadata["keywords"],
                "count": count
            })

        return clusters
    finally:
        db.close()


def get_top_issues(limit=10):
    db = SessionLocal()
    try:
        results = (
            db.query(
                Complaint.issue,
                func.count(Complaint.id).label("count")
            )
            .filter(Complaint.issue != "")
            .group_by(Complaint.issue)
            .order_by(desc("count"))
            .limit(limit)
            .all()
        )

        return [
            {"issue": issue, "count": count}
            for issue, count in results
        ]
    finally:
        db.close()


def get_cluster_complaints(cluster_id, limit=20):
    db = SessionLocal()
    try:
        results = (
            db.query(Complaint)
            .filter(Complaint.cluster_id == cluster_id)
            .limit(limit)
            .all()
        )

        metadata = CLUSTER_METADATA.get(
            cluster_id,
            {"name": f"Unmapped Cluster {cluster_id}"}
        )

        return [
            {
                "id": item.id,
                "date": item.complaint_date,
                "product": item.product,
                "issue": item.issue,
                "cluster_id": item.cluster_id,
                "cluster_name": metadata["name"],
                "narrative": item.narrative[:500]
            }
            for item in results
        ]
    finally:
        db.close()
