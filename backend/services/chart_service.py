import math
import pandas as pd


# Columns that are meaningless to chart
SKIP_KEYWORDS = ["id", "invoice", "index", "uuid", "key", "code"]


def _should_skip(col: str, df: pd.DataFrame) -> bool:
    """
    Returns True if a column should be skipped for charting.
    Skips ID-like columns and date columns.
    """
    col_lower = col.lower()
    if any(keyword in col_lower for keyword in SKIP_KEYWORDS):
        return True
    # Skip datetime columns
    if pd.api.types.is_datetime64_any_dtype(df[col]):
        return True
    # Skip string columns that look like dates
    if df[col].dtype == object:
        sample = df[col].dropna().head(5).astype(str)
        date_like = sum(1 for v in sample if len(v) == 10 and v.count("-") == 2)
        if date_like >= 3:
            return True
    return False


def generate_chart_data(df: pd.DataFrame, profile: dict) -> list:
    """
    Generates chart data algorithmically.
    Always produces:
    1. Histograms for top numeric columns
    2. Count plots for categorical columns
    3. Correlation heatmap
    4. Scatter plot for strongest correlation
    """
    charts = []

    # -------------------------
    # 1. Histograms
    # Top 3 numeric columns with >10 unique values
    # -------------------------
    numeric_cols = [
        col for col in df.select_dtypes(include=["number"]).columns
        if not _should_skip(col, df)
        and df[col].nunique() > 10
    ]

    for col in numeric_cols[:3]:
        data = _histogram_data(df[col])
        if data:
            charts.append({
                "chart_type": "bar",
                "title": f"Distribution of {col}",
                "subtitle": f"How {col} values are spread across the dataset",
                "x_key": "range",
                "y_key": "count",
                "x_label": col,
                "y_label": "Number of Records",
                "data": data
            })

    # -------------------------
    # 2. Count Plots
    # Categorical columns with 2-15 unique values
    # -------------------------
    categorical_cols = [
        col for col in df.columns
        if not _should_skip(col, df)
        and 2 <= df[col].nunique() <= 15
        and col not in numeric_cols
    ]

    for col in categorical_cols[:3]:
        data = _value_counts_data(df, col)
        if data:
            charts.append({
                "chart_type": "bar",
                "title": f"{col} Breakdown",
                "subtitle": f"How records are distributed across each value of {col}",
                "x_key": col,
                "y_key": "count",
                "x_label": col,
                "y_label": "Number of Records",
                "data": data
            })

    # -------------------------
    # 3. Correlation Heatmap
    # Only when 3+ numeric columns exist
    # -------------------------
    heatmap_cols = [
        col for col in df.select_dtypes(include=["number"]).columns
        if not _should_skip(col, df)
    ]

    if len(heatmap_cols) >= 3:
        heatmap_data = _heatmap_data(df[heatmap_cols])
        if heatmap_data:
            charts.append({
                "chart_type": "heatmap",
                "title": "Correlation Heatmap",
                "subtitle": "Strength of relationships between numeric columns. Blue = positive, Red = negative.",
                "columns": heatmap_cols,
                "data": heatmap_data
            })

    # -------------------------
    # 4. Scatter Plot
    # Strongest correlation pair
    # -------------------------
    correlations = profile.get("significant_correlations", {})
    if correlations:
        top_pair = list(correlations.keys())[0]
        score = list(correlations.values())[0]
        col1, col2 = [c.strip() for c in top_pair.split(" vs ")]

        if col1 in df.columns and col2 in df.columns:
            scatter_data = _scatter_data(df, col1, col2)
            if scatter_data:
                direction = "positive" if score > 0 else "negative"
                charts.append({
                    "chart_type": "scatter",
                    "title": f"{col1} vs {col2}",
                    "subtitle": f"Each dot is one record. Shows a {direction} relationship (strength: {score}).",
                    "x_key": col1,
                    "y_key": col2,
                    "x_label": col1,
                    "y_label": col2,
                    "data": scatter_data
                })

    return charts


# -------------------------
# Data Helpers
# -------------------------

def _histogram_data(series: pd.Series, bins: int = 10) -> list:
    try:
        clean = series.dropna()
        if len(clean) == 0:
            return []
        counts, edges = pd.cut(clean, bins=bins, retbins=True)
        result = []
        for i in range(len(edges) - 1):
            label = f"{round(edges[i], 1)}-{round(edges[i+1], 1)}"
            count = int((counts == counts.cat.categories[i]).sum())
            result.append({"range": label, "count": count})
        return result
    except Exception:
        return []


def _value_counts_data(df: pd.DataFrame, col: str) -> list:
    try:
        counts = df[col].value_counts().head(10)
        return [
            {col: str(k), "count": int(v)}
            for k, v in counts.items()
        ]
    except Exception:
        return []


def _heatmap_data(numeric_df: pd.DataFrame) -> list:
    """
    Returns correlation matrix as a flat list for the heatmap.
    Format: [{"x": col1, "y": col2, "value": 0.85}, ...]
    """
    try:
        corr = numeric_df.corr().round(2)
        result = []
        for col1 in corr.columns:
            for col2 in corr.columns:
                val = corr.loc[col1, col2]
                if math.isnan(val):
                    val = 0.0
                result.append({
                    "x": col1,
                    "y": col2,
                    "value": float(val)
                })
        return result
    except Exception:
        return []


def _scatter_data(
    df: pd.DataFrame,
    col1: str,
    col2: str,
    max_points: int = 200
) -> list:
    try:
        sample = df[[col1, col2]].dropna().head(max_points)
        return [
            {col1: row[col1], col2: row[col2]}
            for _, row in sample.iterrows()
        ]
    except Exception:
        return []