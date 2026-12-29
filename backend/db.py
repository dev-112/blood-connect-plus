"""Shared read/write helpers. Existing local database.py remains untouched."""
import os
from contextlib import contextmanager
from fastapi import HTTPException
from psycopg2.extras import RealDictCursor
import psycopg2
from dotenv import load_dotenv
from pathlib import Path

load_dotenv(Path(__file__).resolve().parents[1] / ".env")

def connect():
    url = os.getenv("DATABASE_URL")
    if url:
        return psycopg2.connect(url, connect_timeout=10)
    # Reuse the existing Streamlit connection function locally.
    from database import get_connection
    return get_connection()

def public_demo():
    return os.getenv("PUBLIC_DEMO", "").lower() in ("1", "true", "yes") or bool(os.getenv("RENDER"))

def require_write():
    if public_demo():
        raise HTTPException(403, "Hosted demo is read-only. Use your local synthetic database to test changes.")

@contextmanager
def transaction():
    conn = None
    try:
        conn = connect()
        with conn:
            with conn.cursor(cursor_factory=RealDictCursor) as cur:
                yield cur
    except HTTPException:
        raise
    except psycopg2.Error:
        raise HTTPException(503, "Database operation failed. Check the backend logs and configuration.") from None
    finally:
        if conn is not None:
            conn.close()

def query(sql, params=None):
    with transaction() as cur:
        cur.execute(sql, params)
        return [dict(row) for row in cur.fetchall()]
