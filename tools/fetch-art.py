#!/usr/bin/env python3
"""
Downloads the figurative art Seal draws with from Wikimedia Commons into art/commons/, and
writes art/commons/sources.json: for every file, its page, its author and its licence exactly as
Commons states them.

    python3 tools/fetch-art.py           every file
    python3 tools/fetch-art.py seal      only these ids; the others stay as they are

Only public-domain files and files whose licence allows re-use and changes (CC0, CC BY, CC BY-SA)
are kept; anything marked non-commercial (NC) or no-derivatives (ND), or with no licence at all,
stops the script. The files are kept unchanged; tools/charges.py turns them into modules.

To add a charge: add its id and the file's name on Commons to FILES, run this, then run
tools/charges.py, and add a row to art/commons/README.md.
"""
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'art', 'commons')
API = 'https://commons.wikimedia.org/w/api.php'
AGENT = 'EurthSeal/1.0 (https://eurth.org; art for a free worldbuilding tool)'

# id: file name on Commons. The lion and the eagle are the files Arms uses, with the same credit.
FILES = {
    'mark': 'Wax-seal - Lorc - game-icons.svg',
    'crown': 'Crown - Lorc - game-icons.svg',
    'lion': 'Lion Rampant.svg',
    'eagle': 'Coa Illustration Elements Animal Eagle v2.svg',
    'ship': 'Galleon - Lorc - game-icons.svg',
    'tower': 'Stone-tower - Lorc - game-icons.svg',
    'castle': 'Castle - Lorc - game-icons.svg',
    'key': 'Key - Lorc - game-icons.svg',
    'tree': 'Oak - Lorc - game-icons.svg',
    'anchor': 'Anchor - Lorc - game-icons.svg',
    'fleur': 'Fleur-de-lys - Delapouite - game-icons.svg',
    'sun': 'Sun - Lorc - game-icons.svg',
    'wheat': 'Wheat - Lorc - game-icons.svg',
    'scales': 'Scales - Lorc - game-icons.svg',
    'book': 'Open-book - Lorc - game-icons.svg',
    'quill': 'Quill - Lorc - game-icons.svg',
    'horse': 'Horse-head - Lorc - game-icons.svg',
    'stag': 'Stag-head - Lorc - game-icons.svg',
    'wolf': 'Wolf-head - Lorc - game-icons.svg',
    'bear': 'Bear-head - Delapouite - game-icons.svg',
    'trident': 'Trident - Lorc - game-icons.svg',
    'swords': 'Crossed-swords - Lorc - game-icons.svg',
    # A true seal (no ear flaps), from the arms of Kuivaniemi, Finland: the seal only, not the
    # shield's field or its wavy edge (tools/charges.py, SKIP).
    'seal': 'Kuivaniemi.vaakuna.svg',
}

ALLOWED = re.compile(r'^(public domain|pd\b.*|cc0.*|cc by(-sa)? [0-9.]+.*)$', re.I)
FORBIDDEN = re.compile(r'\b(nc|nd)\b', re.I)


def plain(html):
    return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', html or '')).strip()


def get(url):
    request = urllib.request.Request(url, headers={'User-Agent': AGENT})
    for attempt in range(5):
        try:
            with urllib.request.urlopen(request, timeout=30) as response:
                return response.read()
        except urllib.error.HTTPError as error:
            if error.code == 429 and attempt < 4:
                time.sleep(5 * (attempt + 1))
                continue
            raise


def main():
    os.makedirs(OUT, exist_ok=True)
    only = sys.argv[1:]
    unknown = [key for key in only if key not in FILES]
    if unknown:
        sys.exit('no such id: ' + ', '.join(unknown))
    sources = {}
    if only:
        with open(os.path.join(OUT, 'sources.json')) as f:
            sources = json.load(f)
    for key, title in FILES.items():
        if only and key not in only:
            continue
        query = urllib.parse.urlencode({
            'action': 'query', 'format': 'json', 'titles': 'File:' + title,
            'prop': 'imageinfo', 'iiprop': 'url|extmetadata',
        })
        data = json.loads(get(API + '?' + query))
        page = next(iter(data['query']['pages'].values()))
        if 'imageinfo' not in page:
            sys.exit(f'{title}: not found on Commons')
        info = page['imageinfo'][0]
        meta = info.get('extmetadata', {})
        licence = plain(meta.get('LicenseShortName', {}).get('value'))
        if not licence or FORBIDDEN.search(licence) or not ALLOWED.match(licence):
            sys.exit(f'{title}: licence "{licence}" is not one Seal may use')
        name = title.replace(' ', '_')
        with open(os.path.join(OUT, name), 'wb') as f:
            f.write(get(info['url'].split('?')[0]))
        sources[key] = {
            'file': name,
            'title': title,
            'page': info['descriptionurl'],
            'author': plain(meta.get('Artist', {}).get('value')) or 'unknown',
            'licence': licence,
            'licenceUrl': plain(meta.get('LicenseUrl', {}).get('value')),
        }
        print(f'{key}: {title} ({sources[key]["author"]}, {licence})')
        time.sleep(1.5)
    ordered = {key: sources[key] for key in FILES if key in sources}
    with open(os.path.join(OUT, 'sources.json'), 'w') as f:
        json.dump(ordered, f, indent=2, ensure_ascii=False)
        f.write('\n')


if __name__ == '__main__':
    main()
