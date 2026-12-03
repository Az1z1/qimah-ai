from __future__ import annotations

from math import isfinite


def simulate(customers: int, price: float, adoption: float, development_cost: float,
             monthly_cost: float, monthly_savings: float, months: int) -> dict:
    """Calculate an illustrative scenario. Adoption is a fraction in [0, 1]."""
    values = (customers, price, development_cost, monthly_cost, monthly_savings)
    if any(not isfinite(value) or value < 0 for value in (*values, adoption, months)) or not 0 <= adoption <= 1 or months < 1:
        raise ValueError('Inputs must be nonnegative, adoption 0–1 and months at least 1')
    revenue = customers * price * adoption
    net_monthly = revenue + monthly_savings - monthly_cost
    profit = net_monthly * months - development_cost
    investment = development_cost + monthly_cost * months
    payback = development_cost / net_monthly if net_monthly > 0 else None
    return {'monthly_revenue': revenue, 'annual_revenue': revenue * 12,
            'annual_operating_cost': monthly_cost * 12, 'profit': profit,
            'roi': profit / investment * 100 if investment else None,
            'break_even_month': payback, 'payback_month': payback,
            'monthly_net_benefit': net_monthly, 'period_months': months,
            'note': 'Illustrative assumptions; not a forecast.'}
