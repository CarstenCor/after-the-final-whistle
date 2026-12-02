#!/usr/bin/env python3
"""Synchronize browser-loadable JS with canonical JSON and GeoJSON files."""
import json
from pathlib import Path
root = Path(__file__).resolve().parent.parent
for source, output, variable in [
    ('article-data.json', 'article-data.js', 'STORY_DATA'),
    ('world-outlines.geojson', 'world-outlines.js', 'WORLD_GEOJSON'),
]:
    data = json.loads((root / 'data' / source).read_text(encoding='utf-8'))
    (root / 'data' / output).write_text(
        'window.' + variable + ' = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n',
        encoding='utf-8',
    )
