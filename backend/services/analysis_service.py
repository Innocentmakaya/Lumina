import math
import pandas as pd


def parse_file(file) -> tuple[pd.DataFrame | None, str | None]:
    filename = file.filename

    try:
        if filename.endswith(".csv"):
            df = pd.read_csv(file.file)
        elif filename.endswith(".xlsx"):
            df = pd.read_excel(file.file)
        else:
            return None, f"Unsupported file type: '{filename}'. Please upload a CSV or XLSX file."
    except Exception as e:
        return None, f"Failed to parse file: {str(e)}"

    if df.empty:
        return None, "The uploaded file is empty."

    return df, None


def get_basic_info(df: pd.DataFrame) -> dict:
    return {
        "rows": int(df.shape[0]),
        "columns": int(df.shape[1]),
        "column_names": df.columns.tolist()
    }


def _sanitize(value):
    """
    Converts NaN, Infinity, and -Infinity to None so JSON serialization never fails.
    Recursively handles dicts and lists.
    """
    if isinstance(value, dict):
        return {k: _sanitize(v) for k, v in value.items()}
    if isinstance(value, list):
        return [_sanitize(v) for v in value]
    if isinstance(value, float) and (math.isnan(value) or math.isinf(value)):
        return None
    return value


def analyse_dataframe(df: pd.DataFrame) -> dict:
    profile = {}

    # -------------------------
    # 1. Dataset Health
    # -------------------------
    profile["rows"] = int(df.shape[0])
    profile["columns"] = int(df.shape[1])
    profile["missing_cells_total"] = int(df.isnull().sum().sum())
    profile["duplicate_rows"] = int(df.duplicated().sum())

    # -------------------------
    # 2. Column-level Analysis
    # -------------------------
    numeric_summary = {}
    categorical_summary = {}

    for col in df.columns:
        col_data = df[col]
        missing = int(col_data.isnull().sum())
        unique = int(col_data.nunique())

        base = {
            "missing_values": missing,
            "missing_percentage": f"{round((missing / len(df)) * 100, 1)}%",
            "unique_values": unique,
            "type": str(col_data.dtype)
        }

        if pd.api.types.is_numeric_dtype(col_data):
            desc = col_data.describe()

            base.update({
                "mean": round(float(desc["mean"]), 2),
                "std_dev": round(float(desc["std"]), 2),
                "min": float(desc["min"]),
                "25%": float(desc["25%"]),
                "median": float(desc["50%"]),
                "75%": float(desc["75%"]),
                "max": float(desc["max"])
            })

            zero_count = int((col_data == 0).sum())
            if zero_count > 0:
                base["zeros_count"] = zero_count
                if float(desc["mean"]) > 50 and float(desc["min"]) == 0:
                    base["warning"] = f"Contains {zero_count} zeros which may represent missing data."

            numeric_summary[col] = base

            if unique < 15:
                top_vals = col_data.value_counts(normalize=True).head(5).to_dict()
                categorical_summary[col] = {
                    str(k): f"{round(v * 100, 1)}%" for k, v in top_vals.items()
                }

        else:
            top_vals = col_data.value_counts(normalize=True).head(5).to_dict()
            base["top_categories"] = {
                str(k): f"{round(v * 100, 1)}%" for k, v in top_vals.items()
            }
            categorical_summary[col] = base

    profile["numeric_summary"] = numeric_summary
    profile["categorical_summary"] = categorical_summary

    # -------------------------
    # 3. Correlations
    # -------------------------
    correlations = {}
    numeric_df = df.select_dtypes(include=["number"])

    if len(numeric_df.columns) > 1:
        corr_matrix = numeric_df.corr()
        seen_pairs = set()

        for col1 in numeric_df.columns:
            for col2 in numeric_df.columns:
                if col1 != col2:
                    pair = tuple(sorted((col1, col2)))
                    if pair not in seen_pairs:
                        val = corr_matrix.loc[col1, col2]
                        if abs(val) > 0.3:
                            correlations[f"{col1} vs {col2}"] = round(float(val), 2)
                        seen_pairs.add(pair)

    profile["significant_correlations"] = dict(
        sorted(correlations.items(), key=lambda x: abs(x[1]), reverse=True)[:10]
    )

    # Sanitize entire profile before returning
    return _sanitize(profile)