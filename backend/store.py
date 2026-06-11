# In-memory storage for uploaded datasets
# Each entry: { "df": DataFrame, "df_cleaned": DataFrame | None, "profile": dict | None }

DATASTORE: dict = {}