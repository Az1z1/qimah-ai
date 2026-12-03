from __future__ import annotations

from math import isfinite

DEFAULT_WEIGHTS = {'economic_potential': 25, 'market_demand': 20, 'data_readiness': 20,
                   'public_value': 15, 'feasibility': 10, 'evidence_confidence': 10}


def score_opportunity(scores: dict, weights: dict | None = None,
                      governance_status: str = 'Additional evidence required') -> dict:
    weights = DEFAULT_WEIGHTS.copy() if weights is None else dict(weights)
    if set(weights) != set(DEFAULT_WEIGHTS) or any(not isfinite(w) or w < 0 for w in weights.values()) or sum(weights.values()) <= 0:
        raise ValueError('Weights must include all criteria and have a positive sum')
    clean = {}
    for key in DEFAULT_WEIGHTS:
        value = scores.get(key, 0)
        if value is None:
            value = 0
        if not isfinite(float(value)) or not 0 <= float(value) <= 100:
            raise ValueError('Scores must be between 0 and 100')
        clean[key] = float(value)
    total = sum(clean[k] * weights[k] for k in clean) / sum(weights.values())
    blocked = governance_status.lower() in {'restricted or blocked', 'restricted', 'blocked', 'prohibited'}
    return {'score': round(total, 1), 'criteria': clean, 'weights': weights,
            'eligible': not blocked, 'governance_status': governance_status,
            'explanation': 'Weighted 0–100; missing evidence scores zero. Governance is an independent gate.'}
