"""Small-data demonstration: time-index Ridge regression on monthly requested units."""
from datetime import date
import numpy as np
from sklearn.linear_model import Ridge
from sklearn.metrics import mean_absolute_error

def add_months(month, n):
    y, m = divmod(month.year * 12 + month.month - 1 + n, 12)
    return date(y, m + 1, 1)

def forecast_months(rows, horizon=3):
    # Caller provides consecutive complete months including zero-demand months.
    if len(rows) < 6:
        return {"available": False, "reason": "At least six completed months are required."}
    y = np.asarray([r["units"] for r in rows], dtype=float)
    if not np.isfinite(y).all() or np.any(y < 0):
        return {"available": False, "reason": "Invalid monthly totals."}
    n = len(y)
    x = np.arange(n, dtype=float).reshape(-1, 1)
    holdout = max(2, min(3, n // 4))
    split = n - holdout
    model = Ridge(alpha=10.0)
    model.fit(x[:split], y[:split])
    predicted = np.maximum(0, model.predict(x[split:]))
    baseline = np.full(holdout, y[:split].mean())
    mae = float(mean_absolute_error(y[split:], predicted))
    baseline_mae = float(mean_absolute_error(y[split:], baseline))
    model.fit(x, y)
    future = np.maximum(0, model.predict(np.arange(n, n + horizon).reshape(-1, 1)))
    last = rows[-1]["month"]
    if isinstance(last, str):
        last = date.fromisoformat(last[:10])
    predictions = [{"month": add_months(last, i+1).isoformat(), "units": round(float(v), 1)}
                   for i, v in enumerate(future)]
    return {
        "available": True, "model": "Ridge regression", "target": "Monthly units requested",
        "trainingMonths": n, "holdoutMonths": holdout,
        "mae": round(mae, 2), "baselineMae": round(baseline_mae, 2),
        "history": [{"month": str(r["month"])[:10], "units": int(r["units"])} for r in rows],
        "validation": [{"month": str(rows[split+i]["month"])[:10], "actual": int(y[split+i]),
                        "predicted": round(float(v), 1)} for i,v in enumerate(predicted)],
        "predictions": predictions,
        "note": "Synthetic-data forecast for demonstration only; not a supply recommendation."
    }
