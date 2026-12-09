"""Measurements on caller-supplied custody candidates. No source assets are published."""
import argparse
from fractions import Fraction
from itertools import combinations
import json
import math
from PIL import Image


def image_a(image):
    # Inner diamond tips marked in original pixel coordinates. The comparison
    # is confined to a band around this diamond to exclude the outer lattice.
    tips = [(256, 234), (279, 256), (256, 278), (233, 256)]
    segments = list(zip(tips, tips[1:] + tips[:1]))
    width = 2.7

    def segment_distance(point, segment, trim):
        (x0, y0), (x1, y1) = segment
        dx, dy = x1 - x0, y1 - y0
        length = math.hypot(dx, dy)
        t = ((point[0]-x0)*dx + (point[1]-y0)*dy) / length**2
        t = min(1-trim/length, max(trim/length, t))
        return math.hypot(point[0]-x0-t*dx, point[1]-y0-t*dy)

    band = {
        (x, y): tuple(min(segment_distance((x, y), s, trim) for s in segments) <= width
                      for trim in (0, 6))
        for x in range(223, 289) for y in range(224, 289)
        if min(segment_distance((x, y), s, 0) for s in segments) <= 5
    }
    scores = {}
    for threshold in (128, 160, 192):
        actual = {point for point in band if image.getpixel(point) >= threshold}
        scores[str(threshold)] = {}
        for index, name in enumerate(('closed_strokes', 'strokes_with_open_corners')):
            predicted = {point for point, model in band.items() if model[index]}
            scores[str(threshold)][name] = {
                'overlap': len(actual & predicted),
                'union': len(actual | predicted),
                'iou': round(len(actual & predicted)/len(actual | predicted), 6)
            }
    return {'tag':'Source-stated','size':list(image.size),'tip_annotations':tips,
            'stroke_half_width_px':width,'open_corner_trim_px':6,'assessment_band_px':5,
            'band_pixels':len(band),'scores':scores}


def intersect(first, second):
    (x1, y1), (x2, y2) = first
    (x3, y3), (x4, y4) = second
    d = (x1-x2)*(y3-y4)-(y1-y2)*(x3-x4)
    a, b = x1*y2-y1*x2, x3*y4-y3*x4
    return Fraction(a*(x3-x4)-(x1-x2)*b, d), Fraction(a*(y3-y4)-(y1-y2)*b, d)


def image_b(image):
    # Annotated candidate diagonals from exterior grid/frame corners toward
    # the inner drawing. Their concurrence is tested, not assumed.
    rails = [
        [(8,10),(74,66)], [(361,9),(306,65)],
        [(8,336),(73,273)], [(363,337),(306,273)]
    ]
    points = [intersect(a, b) for a, b in combinations(rails, 2)]
    intersections = [[round(float(x),3),round(float(y),3)] for x,y in points]
    center_pixels = [(x,y) for x in range(151,187) for y in range(138,166)
                     if image.getpixel((x,y)) >= 210]
    center = [round(sum(p[i] for p in center_pixels)/len(center_pixels),3) for i in (0,1)]
    samples = [(169,153),(193,140),(154,133),(145,162)]
    # A projection countermodel: constant depth vs varying depth. This proves
    # that the annotated screen samples alone cannot recover pitch or depth;
    # it is not a 3D helix fit.
    parallax = []
    for (x,y), z in zip(samples,(1,2,3,4)):
        x, y = Fraction(x-169,382), Fraction(y-153,382)
        alternatives = [(x,y,1),(x*z,y*z,z)]
        assert all((X/Z,Y/Z)==(x,y) for X,Y,Z in alternatives)
        first, second = alternatives
        offset = Fraction(1,10)
        parallax.append(str((second[0]-offset)/second[2]-(first[0]-offset)/first[2]))
    return {'tag':'Source-stated','size':list(image.size),'candidate_grid_rails':rails,
            'pairwise_intersections_px':intersections,'core_roi_xyxy':[151,138,187,166],
            'core_luma_threshold':210,'bright_pixel_count':len(center_pixels),'centroid_px':center,
            'screen_sample_annotations':samples,'countermodel_depths':[1,2,3,4],
            'hypothetical_second_view_horizontal_delta_normalized':parallax}


parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('image_a')
parser.add_argument('image_b')
args = parser.parse_args()
with Image.open(args.image_a) as a, Image.open(args.image_b) as b:
    assert (a.size,b.size)==((512,512),(382,346))
    print(json.dumps({'tag':'Source-stated','candidateA':image_a(a.convert('L')),
                      'candidateB':image_b(b.convert('L'))}, indent=2))
