"""Integer arithmetic and source-example regression, not contract conformance."""
import json
import re
from decimal import Decimal
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = 'specification/validation/commerce-arithmetic.json'


def allocation(S, B, R, F, C):
    if any(type(x) is not int for x in (S, B, R, F, C)):
        raise ValueError('Smallest units and basis points must be integers')
    if S <= 0 or B < 0 or F < 0 or not 0 <= R <= C <= 5000:
        raise ValueError('Outside Commerce sale arithmetic domain')
    # Unbounded intermediates deliberately avoid native-width multiplication overflow.
    P, L, K = S * R // 10000, B * F // 10000, S * C // 10000
    return P, L, K, min(K, max(P, L))


def table(source, name):
    match = re.search(r'<!-- arithmetic:' + name + r' -->(.*?)<!-- /arithmetic:' + name + r' -->', source, re.S)
    if not match:
        raise ValueError('Missing arithmetic source table: ' + name)
    return [[cell.strip() for cell in line.strip('|').split('|')]
            for line in match[1].splitlines() if re.match(r'^\|\s*\d', line)]


def check_sources(source, plan, cases):
    for case in cases:
        if type(case['D']) is not int or allocation(*(case[k] for k in ('S','B','R','F','C')))[-1] != case['D']:
            raise ValueError('Fractional or incorrect expected allocation: ' + case['id'])
    rows = table(source, 'smallest-unit')
    if len(rows) != 4:
        raise ValueError('Expected four smallest-unit examples')
    for row in rows:
        if not all(re.fullmatch(r'0|[1-9][0-9]*', x) for x in row):
            raise ValueError('Fractional/noncanonical smallest-unit example')
        values = list(map(int, row))
        if len(values) != 9 or list(allocation(*values[:5])) != values[5:]:
            raise ValueError('Incorrect smallest-unit example')
    if [list(map(int, r))[:2] + [int(r[-1])] for r in rows] != [[80,100,8],[20,100,2],[5,100,2],[1,100,0]]:
        raise ValueError('CF-01 source expectations drifted')
    display = table(source, 'display')
    if len(display) != 5:
        raise ValueError('Expected five display examples')
    for shown_s, raw_s, raw_p, raw_k, raw_d, shown_d in display:
        if not all(re.fullmatch(r'0|[1-9][0-9]*', v) for v in (raw_s, raw_p, raw_k, raw_d)):
            raise ValueError('Fractional smallest unit in display table')
        S, P, K, D = map(int, (raw_s, raw_p, raw_k, raw_d))
        computed = allocation(S, 10000, 1000, 200, 5000)
        if (P,K,D) != (computed[0],computed[2],computed[3]) or Decimal(shown_s)*100 != S or Decimal(shown_d)*100 != D:
            raise ValueError('Incorrect display conversion')
    cf01 = next(line for line in plan.splitlines() if line.startswith('| CF-01 |'))
    cf03 = next(line for line in plan.splitlines() if line.startswith('| CF-03 |'))
    if '最小单位 B=100' not in cf01 or '最小单位 S=80／20／5／1' not in cf01 or '最小单位 D=8／2／2／0，' not in cf01:
        raise ValueError('CF-01 does not match integer source examples')
    if '前者拒绝销售；后者 D=0' not in cf03:
        raise ValueError('CF-03 smallest-unit boundary drifted')
    return {'arithmetic_vectors':len(cases), 'source_example_rows':len(rows)+len(display),
            'scope':'arithmetic only; CP/MP/CF settlement scenarios remain planned'}


def check(root=ROOT):
    data = json.loads((root/FIXTURE).read_text(encoding='utf-8'))
    return check_sources((root/'specification/commerce-adapter-v0.1.md').read_text(encoding='utf-8'),
                         (root/'specification/conformance/commerce-marketplace-plan.md').read_text(encoding='utf-8'), data['cases'])


if __name__ == '__main__':
    print(json.dumps({'passed':True, **check()}, ensure_ascii=False))
