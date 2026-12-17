import pandas as pd

from backend.app.database import Base, engine, SessionLocal
from backend.app.models import Complaint

CSV_FILE = "data/voicepulse_sample.csv"
BATCH_SIZE = 1000


def import_complaints():
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()

    try:
        existing = db.query(Complaint).count()

        if existing > 0:
            print(f"Database already contains {existing} complaints.")
            print("Skipping import to avoid duplicate records.")
            return

        imported = 0

        for chunk in pd.read_csv(
            CSV_FILE,
            dtype=str,
            keep_default_na=False,
            chunksize=BATCH_SIZE
        ):
            records = []

            for _, row in chunk.iterrows():
                records.append(
                    Complaint(
                        complaint_date=row["Date received"],
                        product=row["Product"],
                        issue=row["Issue"],
                        narrative=row["Consumer complaint narrative"]
                    )
                )

            db.add_all(records)
            db.commit()

            imported += len(records)
            print(f"Imported {imported:,} complaints")

        print(f"\nImport complete: {imported:,} complaints")

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":
    import_complaints()
