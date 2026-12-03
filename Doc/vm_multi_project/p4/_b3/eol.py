# -*- coding: utf-8 -*-
"""묶음3 대상 파일 줄 끝, BOM, CR 수 확인"""
import glob, os, sys
sys.stdout.reconfigure(encoding='utf-8')
for f in sorted(glob.glob('tools/AsisLive/*.py')):
    b = open(f, 'rb').read()
    print(os.path.basename(f), 'CRLF' if b'\r\n' in b else 'LF', b.count(b'\r'), b.count(b'\n'), 'BOM' if b[:3] == b'\xef\xbb\xbf' else '')
