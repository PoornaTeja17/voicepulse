from sqlalchemy import Column, Integer, String, Text
from backend.app.database import Base


class Complaint(Base):
    __tablename__ = "complaints"

    id = Column(Integer, primary_key=True, index=True)
    complaint_date = Column(String(20), nullable=True)
    product = Column(String(255), nullable=True)
    issue = Column(String(255), nullable=True)
    narrative = Column(Text, nullable=False)
    cluster_id = Column(Integer, nullable=True)
