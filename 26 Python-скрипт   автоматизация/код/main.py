"""Заготовка скрипта под задачу клиента: настройки из .env, журнал в файл, понятные ошибки.
Запуск: python main.py <вход> [--out папка]"""
import argparse
import logging
import os
from pathlib import Path

HERE = Path(__file__).parent
logging.basicConfig(filename=HERE / "журнал.log", level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s",
                    encoding="utf-8")
for line in (HERE / ".env").read_text(encoding="utf-8").splitlines() if (HERE / ".env").is_file() else []:
    if "=" in line and not line.lstrip().startswith("#"):
        k, v = line.split("=", 1)
        os.environ.setdefault(k.strip(), v.strip())


def run(src: Path, out: Path) -> int:
    """Здесь — задача клиента. Возвращает, сколько обработано."""
    out.mkdir(parents=True, exist_ok=True)
    files = sorted(p for p in src.iterdir() if p.is_file()) if src.is_dir() else [src]
    for p in files:
        logging.info("обработан %s", p.name)
    return len(files)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("src", type=Path)
    ap.add_argument("--out", type=Path, default=HERE / "результат")
    a = ap.parse_args()
    if not a.src.exists():
        raise SystemExit(f"нет такого файла или папки: {a.src}")
    n = run(a.src, a.out)
    print(f"готово: {n}, журнал — журнал.log")


if __name__ == "__main__":
    main()
