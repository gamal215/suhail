#!/usr/bin/env python3
"""يختم index.html برقم البناء والتاريخ (بيتغيّر كل رفعة)."""
import re, sys, json, datetime
BUILD = sys.argv[1] if len(sys.argv) > 1 else '2'
p = 'index.html'
s = open(p, encoding='utf-8').read()
s = re.sub(r'<!--\s*سُهيل · build [^>]*-->', '', s)
s = s.replace('<!doctype html>', '<!doctype html>\n<!-- سُهيل · build %s · %s -->' % (BUILD, datetime.date.today().isoformat()), 1)
open(p, 'w', encoding='utf-8').write(s)
print('stamped build', BUILD)
