from google import genai


# -------------------------
# Client Setup
# -------------------------
_client = None


def get_client(api_key: str) -> genai.Client:
    global _client
    if _client is None:
        _client = genai.Client(api_key=api_key)
    return _client


def _ask_gemini(client: genai.Client, prompt: str) -> str:
    try:
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt
        )
        return response.text
    except Exception as e:
        return f"LLM Error: {str(e)}"


# -------------------------
# Profile → Clean English
# -------------------------
def _profile_to_english(profile: dict) -> str:
    lines = []

    lines.append(
        f"The dataset has {profile['rows']} rows and {profile['columns']} columns."
    )

    missing = profile.get("missing_cells_total", 0)
    if missing == 0:
        lines.append("There are NO missing values in the dataset.")
    else:
        lines.append(f"There are {missing} missing values in total.")

    duplicates = profile.get("duplicate_rows", 0)
    if duplicates == 0:
        lines.append("There are no duplicate rows.")
    else:
        lines.append(f"There are {duplicates} duplicate rows.")

    lines.append("\nNumeric Column Statistics:")
    for col, stats in profile.get("numeric_summary", {}).items():
        lines.append(
            f"- '{col}': mean={stats['mean']}, min={stats['min']}, "
            f"max={stats['max']}, std={stats['std_dev']}, median={stats['median']}."
        )
        if "warning" in stats:
            lines.append(f"  WARNING: '{col}' {stats['warning']}")

    lines.append("\nCategorical Column Distributions:")
    for col, dist in profile.get("categorical_summary", {}).items():
        if isinstance(dist, dict):
            top = ", ".join(
                [f"{k} ({v})" for k, v in list(dist.items())[:3]]
            )
            lines.append(f"- '{col}': {top}")

    lines.append("\nSignificant Correlations:")
    correlations = profile.get("significant_correlations", {})
    if correlations:
        for pair, score in list(correlations.items())[:10]:
            direction = "positive" if score > 0 else "negative"
            lines.append(f"- {pair}: {direction} correlation of {score}.")
    else:
        lines.append("- No significant correlations found.")

    return "\n".join(lines)


# -------------------------
# Feature 1: Insights
# -------------------------
def generate_insights(profile: dict, api_key: str) -> str:
    client = get_client(api_key)
    english_summary = _profile_to_english(profile)

    prompt = f"""
    You are a data analyst. Analyse the dataset summary below and give a short, direct report.

    DATASET SUMMARY:
    {english_summary}

    Respond with exactly 4 short bullet points:
    - Data Quality: one sentence on cleanliness
    - Key Pattern: the single most interesting finding
    - Strongest Relationship: the most notable correlation and what it means
    - Watch Out For: one data issue worth investigating

    Keep each bullet point to 1-2 sentences maximum. No headers, no sub-bullets, no lengthy explanations.
    """

    return _ask_gemini(client, prompt)


# -------------------------
# Feature 2: Chat
# -------------------------
def answer_question(profile: dict, question: str, api_key: str) -> str:
    client = get_client(api_key)
    english_summary = _profile_to_english(profile)

    prompt = f"""
    You are a helpful data assistant. A user is asking questions about their dataset.

    Below are the KNOWN FACTS about the dataset.
    Answer ONLY using these facts. If the answer is not in the facts, say so honestly.
    Do not guess or invent information.

    KNOWN FACTS:
    {english_summary}

    USER QUESTION: "{question}"

    Give a direct, clear answer in 2-3 sentences.
    """

    return _ask_gemini(client, prompt)