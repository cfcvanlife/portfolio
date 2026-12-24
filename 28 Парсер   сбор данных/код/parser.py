"""Заготовка парсера: страницы из config.json → поля по CSS-селекторам → CSV. Соблюдает robots.txt и паузу между
запросами. Сначала проверь правила сайта (Условия использования) и закон о персональных данных.
Запуск: python parser.py"""
import csv
import json
import time
import urllib.robotparser
from pathlib import Path
from urllib.parse import urljoin, urlparse

import requests
from bs4 import BeautifulSoup

HERE = Path(__file__).parent
CFG = json.loads((HERE / "config.json").read_text(encoding="utf-8"))
UA = CFG.get("user_agent", "Mozilla/5.0 (compatible; parser)")


def allowed(url: str, cache: dict) -> bool:
    base = f"{urlparse(url).scheme}://{urlparse(url).netloc}"
    if base not in cache:
        rp = urllib.robotparser.RobotFileParser(base + "/robots.txt")
        try:
            rp.read()
        except OSError:
            rp = None
        cache[base] = rp
    return cache[base] is None or cache[base].can_fetch(UA, url)


def main() -> None:
    rows, robots = [], {}
    for url in CFG["urls"]:
        if not allowed(url, robots):
            print("robots.txt запрещает:", url)
            continue
        page = BeautifulSoup(requests.get(url, headers={"User-Agent": UA}, timeout=30).content, "html.parser")  # байты: кодировку берёт из <meta>, а не «латиницу по умолчанию»
        for item in page.select(CFG["item"]):
            row = {}
            for name, sel in CFG["fields"].items():
                el = item.select_one(sel.split("@")[0]) if sel.split("@")[0] else item
                attr = sel.split("@")[1] if "@" in sel else ""
                val = (el.get(attr, "") if attr else el.get_text(" ", strip=True)) if el else ""
                row[name] = urljoin(url, val) if attr in ("href", "src") and val else val
            rows.append(row)
        time.sleep(CFG.get("pause", 2))
    out = HERE / CFG.get("out", "результат.csv")
    with out.open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(CFG["fields"]), delimiter=";")
        w.writeheader()
        w.writerows(rows)
    print(f"строк: {len(rows)} → {out.name}")


if __name__ == "__main__":
    main()
