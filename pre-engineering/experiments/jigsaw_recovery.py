"""Constructive recovery from fixed local sections, not SAT-choice elimination.

Each patch supplies actual values. We construct a global value without enumerating
global assignments. A family of sets of possible patches is a different problem.
"""


def recover(size, sections):
    if type(size) is not int or size < 0:
        raise ValueError('Natural coordinate count required')
    owners = [-1] * size
    values = [None] * size
    entries = 0
    comparisons = 0
    for patch, section in enumerate(sections):
        for coordinate, value in section.items():
            if type(coordinate) is not int or not 0 <= coordinate < size:
                raise ValueError('Coordinate outside object')
            entries += 1
            if owners[coordinate] == -1:
                owners[coordinate] = patch
                values[coordinate] = value
            else:
                comparisons += 1
                if values[coordinate] != value:
                    return dict(status='inconsistent', coordinate=coordinate,
                                patches=[owners[coordinate], patch],
                                conflicting_values=[values[coordinate],value],
                                entries=entries, comparisons=comparisons)
    missing = [i for i,p in enumerate(owners) if p == -1]
    return dict(status='underdetermined' if missing else 'unique',
                value=values, owners=owners, missing=missing,
                entries=entries, comparisons=comparisons)


def semijoin_fixed_point(relations):
    """Exact pairwise filtering only; nonempty result is NOT a global SAT verdict.

    A relation is (scope tuple, set of allowed value tuples). For testing a proposed
    recognition shortcut we preserve every local choice rather than pick one.
    """
    data=[(tuple(scope),set(rows)) for scope,rows in relations]
    changed=True
    while changed:
        changed=False
        for i,(scope,rows) in enumerate(data):
            for j,(other,choices) in enumerate(data):
                if i==j:continue
                shared=[(a,other.index(v)) for a,v in enumerate(scope) if v in other]
                kept={row for row in rows if any(all(row[a]==c[b] for a,b in shared)
                                               for c in choices)}
                if kept!=rows:
                    changed=True
                    rows=kept
                    data[i]=(scope,rows)
    return data
