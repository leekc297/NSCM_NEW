"""캡처에 번호 표시(빨간 원 + 번호)와 강조 사각형을 그린다."""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

USAGE = 'python tools/Docs/uat_guide/annotate.py <캡처 폴더> <출력 폴더>'
if len(sys.argv) != 3 or any(a.startswith('-') for a in sys.argv[1:]):
    print(USAGE)
    sys.exit(0 if any(a in ('--help', '-h') for a in sys.argv[1:]) else 2)

CAP = Path(sys.argv[1])
OUT = Path(sys.argv[2]); OUT.mkdir(parents=True, exist_ok=True)
FONT = ImageFont.truetype('C:/Windows/Fonts/malgunbd.ttf', 22)
RED = (220, 30, 40)

def mark(src, dst, markers, boxes=(), crop=None):
    im = Image.open(src).convert('RGB')
    d = ImageDraw.Draw(im)
    for (x1, y1, x2, y2) in boxes:
        d.rectangle([x1, y1, x2, y2], outline=RED, width=4)
    for no, x, y in markers:
        r = 17
        d.ellipse([x - r, y - r, x + r, y + r], fill=RED, outline=(255, 255, 255), width=3)
        t = str(no); w = d.textlength(t, font=FONT)
        d.text((x - w / 2, y - 15), t, font=FONT, fill=(255, 255, 255))
    if crop: im = im.crop(crop)
    im.save(OUT / dst)
    print(dst, im.size)

# TO-BE SSP0046 전체 설명(번호 1~16)
mark(CAP / 'captures/05_ssp0046_comma_search.png', 'T01_ssp0046_overview.png', [
    (1, 1017, 52), (2, 140, 145), (3, 380, 92), (4, 1830, 94), (5, 262, 117), (6, 1500, 92), (7, 1870, 142),
    (8, 290, 186), (9, 1166, 236), (10, 1857, 238), (11, 1760, 238), (12, 345, 316), (13, 1005, 340),
    (14, 1400, 340), (15, 1845, 340), (16, 418, 356), (17, 296, 940), (18, 1728, 25)])
# 조회조건 4열 2행 + 펼치기
mark(CAP / 'captures/03_ssp0046_init.png', 'T02_search_folded.png', [(1, 285, 186), (2, 1857, 238)],
     boxes=[(285, 143, 1690, 232), (1840, 194, 1875, 228)], crop=(240, 90, 1920, 400))
mark(CAP / 'captures/04_ssp0046_expanded.png', 'T03_search_expanded.png', [(3, 300, 264)],
     boxes=[(285, 243, 605, 285), (1840, 194, 1875, 228)], crop=(240, 90, 1920, 400))
# 쉼표 조회
mark(CAP / 'captures/05_ssp0046_comma_search.png', 'T04_comma_search.png', [(1, 1105, 236), (2, 400, 520), (3, 400, 680), (4, 400, 840)],
     boxes=[(1103, 190, 1230, 228), (406, 425, 535, 583), (406, 585, 535, 743), (406, 745, 535, 903)], crop=(240, 90, 1920, 930))
# Sum 체크박스 SSP0021
mark(CAP / 'captures/09_ssp0021_init.png', 'T05_sum_tobe.png', [(1, 268, 238)], boxes=[(275, 250, 335, 272)], crop=(240, 90, 1920, 360))
mark(Path('C:/Projects/NSCM/Doc/asislive/SSP0021/run_20261112_173614/shots/SSP0021_01_load.png'), 'A05_sum_asis.png', [(1, 1340, 170)],
     boxes=[(1345, 180, 1400, 202)], crop=(252, 140, 1930, 260))
# 우클릭 메뉴
mark(CAP / 'captures/06_ctx_header.png', 'T06_ctx_header.png', [], boxes=[(472, 402, 690, 688)], crop=(270, 370, 1100, 720))
mark(CAP / 'captures/07_ctx_body.png', 'T07_ctx_body.png', [], boxes=[(1307, 437, 1525, 588)], crop=(900, 370, 1700, 640))
# 메뉴 구성
mark(CAP / 'captures/02_shipping_menu.png', 'T08_menu_tobe.png', [(1, 1017, 52), (2, 140, 145), (3, 266, 92), (4, 1820, 92)],
     boxes=[(760, 5, 1370, 48), (0, 112, 238, 190), (1700, 55, 1918, 82)], crop=(0, 0, 1920, 420))
mark(Path('C:/Projects/NSCM/Doc/asislive/SSP0046/run_20261203_214458/shots/SSP0046_02_find.png'), 'A08_menu_asis.png', [(1, 300, 40), (2, 120, 110), (3, 1480, 40), (4, 125, 250)],
     boxes=[(12, 40, 600, 62), (12, 64, 232, 135), (1048, 42, 1926, 62), (12, 145, 246, 540)], crop=(0, 0, 1936, 560))
# AS-IS SSP0046 조회조건
mark(Path('C:/Projects/NSCM/Doc/asislive/SSP0046/run_20261203_214458/shots/SSP0046_02_find.png'), 'A02_search_asis.png', [(1, 1120, 200)],
     boxes=[(1118, 206, 1510, 230)], crop=(252, 145, 1930, 290))
