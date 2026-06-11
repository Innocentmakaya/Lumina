import pandas as pd


def detect_issues(df: pd.DataFrame) -> dict:
    """
    Scans the DataFrame and returns a structured report of all
    data quality issues found — missing values, duplicates, outliers.
    """
    issues = {}

    # -------------------------
    # 1. Missing Values (per column)
    # -------------------------
    missing = {}
    for col in df.columns:
        count = int(df[col].isnull().sum())
        if count > 0:
            missing[col] = {
                "count": count,
                "percentage": f"{round((count / len(df)) * 100, 1)}%",
                "dtype": str(df[col].dtype)
            }
    issues["missing_values"] = missing

    # -------------------------
    # 2. Duplicate Rows
    # -------------------------
    duplicate_count = int(df.duplicated().sum())
    issues["duplicates"] = {
        "count": duplicate_count,
        "percentage": f"{round((duplicate_count / len(df)) * 100, 1)}%"
    }

    # -------------------------
    # 3. Outliers (IQR method, numeric columns only)
    # -------------------------
    outliers = {}
    for col in df.select_dtypes(include=["number"]).columns:
        q1 = df[col].quantile(0.25)
        q3 = df[col].quantile(0.75)
        iqr = q3 - q1
        lower = q1 - 1.5 * iqr
        upper = q3 + 1.5 * iqr
        outlier_count = int(((df[col] < lower) | (df[col] > upper)).sum())
        if outlier_count > 0:
            outliers[col] = {
                "count": outlier_count,
                "percentage": f"{round((outlier_count / len(df)) * 100, 1)}%",
                "lower_bound": round(float(lower), 2),
                "upper_bound": round(float(upper), 2)
            }
    issues["outliers"] = outliers

    return issues


def apply_cleaning(df: pd.DataFrame, instructions: dict) -> tuple[pd.DataFrame, dict]:
    """
    Applies user-chosen cleaning operations to the DataFrame.
    Returns the cleaned DataFrame and a summary of what was done.
    """
    cleaned = df.copy()
    original_rows = len(cleaned)
    summary = []

    # -------------------------
    # 1. Handle Duplicates
    # -------------------------
    duplicate_action = instructions.get("duplicates", "keep")
    if duplicate_action == "remove":
        before = len(cleaned)
        cleaned = cleaned.drop_duplicates()
        removed = before - len(cleaned)
        summary.append(f"Removed {removed} duplicate rows.")

    # -------------------------
    # 2. Handle Missing Values (per column)
    # -------------------------
    missing_instructions = instructions.get("missing_values", {})
    for col, action in missing_instructions.items():
        if col not in cleaned.columns:
            continue

        if action == "drop":
            before = len(cleaned)
            cleaned = cleaned.dropna(subset=[col])
            removed = before - len(cleaned)
            summary.append(f"Dropped {removed} rows with missing values in '{col}'.")

        elif action == "fill_mean":
            if pd.api.types.is_numeric_dtype(cleaned[col]):
                mean_val = round(cleaned[col].mean(), 2)
                cleaned[col] = cleaned[col].fillna(mean_val)
                summary.append(f"Filled missing values in '{col}' with mean ({mean_val}).")

        elif action == "fill_median":
            if pd.api.types.is_numeric_dtype(cleaned[col]):
                median_val = cleaned[col].median()
                cleaned[col] = cleaned[col].fillna(median_val)
                summary.append(f"Filled missing values in '{col}' with median ({median_val}).")

        elif action == "fill_mode":
            mode_val = cleaned[col].mode()
            if not mode_val.empty:
                cleaned[col] = cleaned[col].fillna(mode_val[0])
                summary.append(f"Filled missing values in '{col}' with mode ({mode_val[0]}).")

        elif action.startswith("fill_custom:"):
            custom_val = action.split("fill_custom:")[1]
            # Try to cast to numeric if the column is numeric
            if pd.api.types.is_numeric_dtype(cleaned[col]):
                try:
                    custom_val = float(custom_val)
                except ValueError:
                    pass
            cleaned[col] = cleaned[col].fillna(custom_val)
            summary.append(f"Filled missing values in '{col}' with custom value ({custom_val}).")

    # -------------------------
    # 3. Handle Outliers (per column)
    # -------------------------
    outlier_instructions = instructions.get("outliers", {})
    for col, action in outlier_instructions.items():
        if col not in cleaned.columns:
            continue

        q1 = cleaned[col].quantile(0.25)
        q3 = cleaned[col].quantile(0.75)
        iqr = q3 - q1
        lower = q1 - 1.5 * iqr
        upper = q3 + 1.5 * iqr

        if action == "remove":
            before = len(cleaned)
            cleaned = cleaned[
                (cleaned[col] >= lower) & (cleaned[col] <= upper)
            ]
            removed = before - len(cleaned)
            summary.append(f"Removed {removed} outlier rows in '{col}'.")

        elif action == "cap":
            cleaned[col] = cleaned[col].clip(lower=lower, upper=upper)
            summary.append(
                f"Capped outliers in '{col}' to range [{round(lower, 2)}, {round(upper, 2)}]."
            )

    # -------------------------
    # Final Summary
    # -------------------------
    final_rows = len(cleaned)
    rows_removed = original_rows - final_rows

    return cleaned, {
        "original_rows": original_rows,
        "final_rows": final_rows,
        "rows_removed": rows_removed,
        "operations": summary
    }