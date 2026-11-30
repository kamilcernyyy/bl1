"""Site plan traced from v2/img/aerial-1600.webp, drawn over that same picture (coordinates are pixels of that picture).

ORDER assigns house numbers to the traced footprints, walking along the street. The picture carries no numbers, so
the order is an assumption: each number sits on a footprint of its own type (two-storey = half of a twin house).
When HP DOMY confirm the numbering, change ORDER only. There is no north arrow on purpose: orientation is not confirmed.
"""
ORDER = [1, 2, 3, 4, 5, 6, 7, 8, 10, 9, 11, 13, 12, 14]
KIND = "ppzzppzppzppzz"   # p = half of a twin house (grey roof), z = single-storey (green roof) as drawn in the picture
# roof x, y, w, h
ROOF = [(104, 140, 96, 61), (104, 201, 96, 61), (112, 340, 128, 68), (112, 408, 128, 69), (146, 587, 61, 95), (207, 587, 61, 95), (382, 518, 69, 125),
        (485, 531, 61, 95), (546, 514, 61, 95), (648, 449, 69, 126), (780, 438, 61, 95), (841, 416, 61, 95), (961, 327, 69, 126), (1077, 270, 69, 127)]
LOT = ["82,112 235,120 355,134 355,201 82,201", "82,201 355,201 355,304 82,304", "82,304 355,304 355,408 84,408", "84,408 355,408 355,502 88,508", "88,508 207,506 207,746 150,746 104,741 94,730",
       "207,506 355,502 358,722 280,736 207,746", "355,134 455,143 457,700 358,722", "455,143 546,150 546,687 457,700", "546,150 648,157 648,664 546,687", "648,157 745,166 748,629 648,664",
       "745,166 841,172 841,592 748,629", "841,172 930,180 932,559 841,592", "930,180 1030,186 1030,428 1040,452 1044,490 1034,515 1014,530 932,559", "1030,186 1207,208 1207,431 1140,465 1118,473 1098,467 1086,452 1075,418 1030,428"]
TERRACE = [(224, 165, 32, 43), (224, 209, 32, 45), (250, 342, 35, 63), (250, 407, 35, 70), (185, 547, 44, 33), (229, 547, 43, 33), (392, 479, 60, 35), (508, 493, 38, 34), (554, 478, 45, 33), (650, 412, 67, 34), (796, 403, 44, 33), (842, 381, 46, 33), (958, 292, 68, 33), (1073, 238, 67, 30)]
CARPORT = [(116, 115, 52, 24), (116, 273, 50, 32), (116, 311, 50, 26), (116, 479, 50, 30), (122, 628, 23, 50), (286, 628, 36, 50), (352, 593, 29, 50), (455, 575, 29, 51), (610, 560, 24, 50), (720, 484, 26, 50), (748, 484, 29, 50), (904, 462, 33, 48), (932, 380, 26, 60), (1148, 347, 29, 51)]
POOL = [(295, 173, 27, 31), (315, 374, 26, 27), (305, 414, 37, 58), (391, 382, 37, 58), (523, 422, 27, 31), (682, 314, 35, 59), (848, 309, 27, 30), (960, 203, 35, 59)]
TREE = [(129, 80, 22), (358, 140, 15), (402, 138, 16), (385, 212, 30), (467, 205, 28), (563, 138, 13), (603, 140, 15), (588, 212, 28), (676, 205, 28), (790, 190, 34), (880, 212, 28), (318, 280, 22), (325, 535, 20), (1285, 350, 34)]
STREET = [(155, 822), (217, 822), (279, 815), (362, 800), (440, 781), (517, 773), (593, 748), (684, 728), (762, 704), (829, 682), (908, 654), (979, 620), (1052, 586), (1125, 554), (1184, 524), (1267, 485)]
ROAD = "M20 60H82L94 730 104 741 150 746 207 746 280 736 358 722 457 700 546 687 648 664 748 629 841 592 932 559 1014 530 1034 515 1044 490 1040 452 1030 428 1075 418 1086 452 1098 467 1118 473 1140 465 1207 431 1278 405V478L1100 560Q900 650 700 705T350 785Q200 812 92 802V870H36Z"

LQ = ""   # tiny blurred copy of the aerial picture, inlined by build.py so the map is there before the photo arrives


def plan(houses, status, price, hl=None, small=False):
    """Variant 2 (30. 11.): the aerial visualisation is the plan; lots are outlined over it, each house has a numbered pin.
    On phones CSS turns the whole drawing a quarter turn so it fits the width; the numbers turn back upright."""
    by = {h["id"]: h for h in houses}
    for n, k in zip(ORDER, KIND):
        assert by[n]["type"] == {"p": "patrovy", "z": "prizemni"}[k], n
    s = (f'<svg class="plan" viewBox="14 56 1312 790" role="{"img" if hl else "group"}" aria-label="Situace domů nad vizualizací ulice, ilustrační{f": dům {hl}" if hl else ""}">'
         f'<filter id="lqb" x="0" y="0" width="1" height="1"><feGaussianBlur stdDeviation="14" edgeMode="duplicate"/></filter><image class="lq" href="{LQ}" x="-30" y="-30" width="1660" height="960" preserveAspectRatio="none" filter="url(#lqb)"/>'
         '<image class="aer" href="img/aerial-1600.webp" x="0" y="0" width="1600" height="900" preserveAspectRatio="none"/><rect class="shade" x="0" y="0" width="1600" height="900"/>'
         # everything except the free and reserved lots goes darker, so the eye lands on what can still be bought
         '<mask id="spm"><rect x="0" y="0" width="1600" height="900" fill="#fff"/>'
         + "".join(f'<polygon points="{LOT[i]}" fill="#000"/>' for i, n in enumerate(ORDER) if by[n]["status"] != "prodany")
         + '</mask><rect class="spot" x="0" y="0" width="1600" height="900" mask="url(#spm)"/>')
    for i, n in enumerate(ORDER):
        h = by[n]; x, y, w, d = ROOF[i]; cx, cy = x + w / 2, y + d / 2; on = " on" if hl == n else ""
        a = "" if hl else f' tabindex="0" role="button" aria-pressed="false" aria-label="Dům {n}, {status[h["status"]]}, {price(h).replace("&nbsp;", " ")}"'
        s += (f'<g class="house h--{h["status"]}{on}" data-id="{n}"{a}><polygon class="lot" points="{LOT[i]}"/>'
              f'<g class="pin"><circle cx="{cx:g}" cy="{cy:g}" r="22"/><text x="{cx:g}" y="{cy + 8:g}">{n}</text></g></g>')
    return s + "</svg>"
