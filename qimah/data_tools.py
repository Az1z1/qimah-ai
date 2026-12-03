"""Small, bounded data ingestion and quality profiling helpers."""
from __future__ import annotations

from io import BytesIO
from pathlib import Path
from zipfile import BadZipFile, ZipFile

import pandas as pd

from .security import MAX_BYTES, MAX_COLUMNS, MAX_ROWS


def load_dataset(content: bytes, filename: str) -> pd.DataFrame:
    if not content:
        raise ValueError("The file is empty")
    if len(content) > MAX_BYTES:
        raise ValueError("File exceeds 5 MB limit")
    extension = Path(filename).suffix.lower()
    try:
        if extension == ".csv":
            df = pd.read_csv(BytesIO(content), nrows=MAX_ROWS + 1)
        elif extension == ".json":
            df = pd.read_json(BytesIO(content))
        elif extension == ".xlsx":
            with ZipFile(BytesIO(content)) as archive:
                if sum(item.file_size for item in archive.infolist()) > MAX_BYTES * 10:
                    raise ValueError("Expanded workbook exceeds the safety limit")
            df = pd.read_excel(BytesIO(content), nrows=MAX_ROWS + 1)
        else:
            raise ValueError("Supported formats: CSV, JSON and XLSX")
    except (ValueError, UnicodeError, BadZipFile, ImportError) as exc:
        raise ValueError(f"Could not read dataset: {exc}") from exc
    except Exception as exc:
        raise ValueError("Could not read the dataset; check its format") from exc
    if df.empty:
        raise ValueError("The dataset contains no records")
    if len(df) > MAX_ROWS or len(df.columns) > MAX_COLUMNS:
        raise ValueError(f"Dataset exceeds {MAX_ROWS:,} rows or {MAX_COLUMNS} columns")
    df.columns = [str(column) for column in df.columns]
    return df


def profile_dataset(df: pd.DataFrame) -> dict:
    if df.empty:
        raise ValueError("The dataset contains no records")
    cells = len(df) * len(df.columns)
    missing = int(df.isna().sum().sum())
    return {
        "rows": int(len(df)),
        "columns": int(len(df.columns)),
        "schema": {str(name): str(dtype) for name, dtype in df.dtypes.items()},
        "missing_values": missing,
        "missing_percent": round(100 * missing / cells, 2) if cells else 0.0,
        "duplicate_rows": int(df.duplicated().sum()),
        "missing_by_column": {str(k): int(v) for k, v in df.isna().sum().items()},
    }


def find_relationships(left: pd.DataFrame, right: pd.DataFrame) -> list[dict]:
    """Suggest common columns; overlaps are not proof of semantic equivalence."""
    relationships = []
    for key in sorted(set(left.columns) & set(right.columns)):
        a = set(left[key].dropna().astype(str).str.strip().str.casefold())
        b = set(right[key].dropna().astype(str).str.strip().str.casefold())
        overlap = len(a & b)
        if overlap:
            relationships.append({"column": str(key), "overlap": overlap, "left_unique": len(a), "right_unique": len(b), "requires_review": True})
    return relationships
