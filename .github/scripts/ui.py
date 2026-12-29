"""Reads a `uiautomator dump` of the app: find a button, list nodes, check Home."""
import re
import sys
import xml.etree.ElementTree as ET


def nodes(path):
    for node in ET.parse(path).iter('node'):
        label = node.get('content-desc') or node.get('text')
        if label:
            yield label, [int(n) for n in re.findall(r'-?\d+', node.get('bounds'))]


def main():
    mode, path, *names = sys.argv[1:]
    if mode == 'center':
        for label, (x1, y1, x2, y2) in nodes(path):
            if label in names:
                print((x1 + x2) // 2, (y1 + y2) // 2)
                return
    elif mode == 'list':
        for label, (x1, y1, x2, y2) in nodes(path):
            print(f'{label[:40]!r} x={x1}..{x2} y={y1}..{y2}')
    elif mode == 'check':
        cards = [b for label, b in nodes(path) if re.search(r'\bdeck (Curr|Resume|Portf|Linked)', label)]
        # On a 1080x2400 screen each card sits inside the sides and is compact.
        ok = bool(cards) and all(x1 >= 0 and x2 <= 1080 and x1 < 200 and y2 - y1 < 800 for x1, y1, x2, y2 in cards)
        sys.exit(0 if ok else 1)


main()
