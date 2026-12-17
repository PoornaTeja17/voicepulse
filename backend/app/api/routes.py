from fastapi import APIRouter, Query

from backend.app.services.insights import (
    get_overview,
    get_product_distribution,
    get_cluster_distribution,
    get_top_issues,
    get_cluster_complaints
)

router = APIRouter(prefix="/api", tags=["VoicePulse Insights"])


@router.get("/overview")
def overview():
    return get_overview()


@router.get("/products")
def product_distribution():
    return get_product_distribution()


@router.get("/clusters")
def cluster_distribution():
    return get_cluster_distribution()


@router.get("/issues")
def top_issues(limit: int = Query(default=10, ge=1, le=50)):
    return get_top_issues(limit)


@router.get("/clusters/{cluster_id}/complaints")
def cluster_complaints(
    cluster_id: int,
    limit: int = Query(default=20, ge=1, le=100)
):
    return get_cluster_complaints(cluster_id, limit)
