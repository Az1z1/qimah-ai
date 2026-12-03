from __future__ import annotations

POLICIES = [
    {'policy': 'Data Monetization Policy', 'url': 'https://dgp.sdaia.gov.sa/wps/portal/pdp/knowledgecenter/details/DataMonetizationPolicy', 'section': 'Section 5, government entity obligations', 'explanation': 'Protect open-data availability and assess rights for value-added products.'},
    {'policy': 'Data Sharing Policy', 'url': 'https://dgp.sdaia.gov.sa/wps/wcm/connect/b5d1907f-1b54-469d-8609-204ede2fa928/Data%2BSharing%2BPolicy.pdf?MOD=AJPERES', 'section': 'Scope and general rules', 'explanation': 'Assess whether a sharing agreement and purpose restrictions apply.'},
    {'policy': 'Personal Data Protection Law', 'url': 'https://dgp.sdaia.gov.sa/wps/portal/pdp/knowledgecenter/details/PDPL/', 'section': 'Applicability to personal data', 'explanation': 'Personal information requires specialist review before processing or transfer.'},
    {'policy': 'Open Data Policy', 'url': 'https://dgp.sdaia.gov.sa/', 'section': 'Policy reference portal; section to verify', 'explanation': 'Check the actual license, terms and redistribution rights for each dataset.'},
]


def screen(datasets: list[dict]) -> list[dict]:
    findings = []
    for dataset in datasets:
        name = str(dataset.get('name', 'Dataset'))
        license_text = str(dataset.get('license') or '').strip()
        use = ' '.join(str(dataset.get(key) or '') for key in ('usage', 'classification', 'license')).lower()
        blocked = any(word in use for word in ('restricted', 'prohibited', 'confidential', 'no commercial', 'non-commercial', 'noncommercial', 'no redistribution', 'سري', 'مقيد', 'محظور'))
        personal = bool(dataset.get('has_personal_data', False))
        status = 'Restricted or blocked' if blocked else 'Human review required' if personal else 'Additional evidence required'
        findings.append({'dataset': name, 'status': status, 'policy': 'Data Monetization Policy',
            'url': POLICIES[0]['url'], 'section': POLICIES[0]['section'],
            'explanation': 'Verify classification, intended use, and license. ' + ('Personal data flagged. ' if personal else '') + ('License: ' + license_text if license_text else 'License not established.'),
            'action': 'Obtain owner and legal review before use or release.',
            'uncertainty': 'Preliminary screening only; no legal or regulatory approval.'})
    return findings
