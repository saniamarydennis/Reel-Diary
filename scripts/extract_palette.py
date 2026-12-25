#!/usr/bin/env python3
"""
Lightweight zero-dependency k-means dominant palette extractor for Reel Diary.
Reads a JSON object from stdin:
  { "pixels": [[r, g, b], ...], "k": 5 }
Outputs a JSON array of dominant color clusters sorted by share descending:
  [{ "hex": "#2A6B6E", "weight": 0.42, "family": "Teal", "mood": "Surreal" }, ...]
"""

import json
import math
import sys
from typing import Dict, List, Tuple

MAX_PIXELS = 4000
DEFAULT_K = 5
MAX_ITERS = 14

REFERENCE_FAMILIES: List[Tuple[str, Tuple[int, int, int], str]] = [
    ("Teal", (38, 112, 116), "Surreal"),
    ("Amber", (209, 138, 58), "Nostalgic"),
    ("Rose", (184, 110, 114), "Nostalgic"),
    ("Sage", (116, 144, 114), "Cozy"),
    ("Slate", (96, 118, 138), "Tense"),
    ("Cream", (236, 224, 206), "Cozy"),
    ("Terracotta", (178, 108, 86), "Cozy"),
    ("Plum", (102, 74, 86), "Tense"),
    ("Indigo", (60, 74, 112), "Surreal"),
    ("Charcoal", (48, 44, 42), "Tense"),
]


def clamp_byte(value: object) -> int:
    try:
        n = int(round(float(value)))  # type: ignore[arg-type]
    except (TypeError, ValueError):
        return 0
    return max(0, min(255, n))


def rgb_to_hex(rgb: Tuple[float, float, float]) -> str:
    r, g, b = (max(0, min(255, int(round(c)))) for c in rgb)
    return f"#{r:02X}{g:02X}{b:02X}"


def dist_sq(a: Tuple[float, float, float], b: Tuple[float, float, float]) -> float:
    dr = a[0] - b[0]
    dg = a[1] - b[1]
    db = a[2] - b[2]
    return dr * dr + dg * dg + db * db


def classify_family(rgb: Tuple[float, float, float]) -> Tuple[str, str]:
    best_family = "Cream"
    best_mood = "Cozy"
    best_d = float("inf")
    for family, ref_rgb, mood in REFERENCE_FAMILIES:
        d = dist_sq(rgb, (float(ref_rgb[0]), float(ref_rgb[1]), float(ref_rgb[2])))
        if d < best_d:
            best_d = d
            best_family = family
            best_mood = mood
    return best_family, best_mood


def deterministic_init(pixels: List[Tuple[int, int, int]], k: int) -> List[Tuple[float, float, float]]:
    if len(pixels) <= k:
        return [(float(p[0]), float(p[1]), float(p[2])) for p in pixels]

    # Pick spread-out initial centroids (deterministic k-means++ style max-distance)
    centroids: List[Tuple[float, float, float]] = [
        (float(pixels[0][0]), float(pixels[0][1]), float(pixels[0][2]))
    ]
    while len(centroids) < k:
        farthest = pixels[0]
        farthest_d = -1.0
        for p in pixels:
            pf = (float(p[0]), float(p[1]), float(p[2]))
            min_d = min(dist_sq(pf, c) for c in centroids)
            if min_d > farthest_d:
                farthest_d = min_d
                farthest = p
        centroids.append((float(farthest[0]), float(farthest[1]), float(farthest[2])))
    return centroids


def kmeans_palette(pixels: List[Tuple[int, int, int]], k: int) -> List[Dict[str, object]]:
    if not pixels:
        return []

    k = max(1, min(k, 8, len(pixels)))
    centroids = deterministic_init(pixels, k)
    assignments = [0] * len(pixels)

    for _ in range(MAX_ITERS):
        changed = False
        sums = [[0.0, 0.0, 0.0] for _ in range(k)]
        counts = [0] * k

        for idx, p in enumerate(pixels):
            pf = (float(p[0]), float(p[1]), float(p[2]))
            best_ci = 0
            best_d = dist_sq(pf, centroids[0])
            for ci in range(1, k):
                d = dist_sq(pf, centroids[ci])
                if d < best_d:
                    best_d = d
                    best_ci = ci
            if assignments[idx] != best_ci:
                assignments[idx] = best_ci
                changed = True
            sums[best_ci][0] += pf[0]
            sums[best_ci][1] += pf[1]
            sums[best_ci][2] += pf[2]
            counts[best_ci] += 1

        for ci in range(k):
            if counts[ci] > 0:
                centroids[ci] = (
                    sums[ci][0] / counts[ci],
                    sums[ci][1] / counts[ci],
                    sums[ci][2] / counts[ci],
                )

        if not changed:
            break

    counts = [0] * k
    for ci in assignments:
        counts[ci] += 1

    total = float(len(pixels))
    clusters: List[Dict[str, object]] = []
    for ci in range(k):
        if counts[ci] == 0:
            continue
        rgb = centroids[ci]
        family, mood = classify_family(rgb)
        clusters.append(
            {
                "hex": rgb_to_hex(rgb),
                "weight": round(counts[ci] / total, 4),
                "family": family,
                "mood": mood,
            }
        )

    clusters.sort(key=lambda item: float(item["weight"]), reverse=True)
    return clusters


def main() -> int:
    try:
        raw = sys.stdin.read(2_000_000)
        payload = json.loads(raw)
    except (json.JSONDecodeError, ValueError):
        sys.stderr.write("Invalid JSON input.\n")
        return 1

    raw_pixels = payload.get("pixels")
    if not isinstance(raw_pixels, list) or len(raw_pixels) == 0:
        sys.stderr.write("pixels must be a non-empty array.\n")
        return 1

    k_raw = payload.get("k", DEFAULT_K)
    try:
        k = max(2, min(8, int(k_raw)))
    except (TypeError, ValueError):
        k = DEFAULT_K

    pixels: List[Tuple[int, int, int]] = []
    for entry in raw_pixels[:MAX_PIXELS]:
        if isinstance(entry, (list, tuple)) and len(entry) >= 3:
            pixels.append((clamp_byte(entry[0]), clamp_byte(entry[1]), clamp_byte(entry[2])))

    if not pixels:
        sys.stderr.write("No valid RGB pixels provided.\n")
        return 1

    palette = kmeans_palette(pixels, k)
    sys.stdout.write(json.dumps({"palette": palette, "sampleCount": len(pixels)}))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
