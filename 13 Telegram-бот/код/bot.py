"""Заготовка Telegram-бота: меню, запись на услугу, заявки владельцу. Только requests, long polling — без открытых портов.
Настройка: .env рядом (см. .env.example). Запуск: python bot.py"""
import csv
import json
import os
import time
from pathlib import Path

import requests

HERE = Path(__file__).parent
for line in (HERE / ".env").read_text(encoding="utf-8").splitlines() if (HERE / ".env").is_file() else []:
    if "=" in line and not line.lstrip().startswith("#"):
        k, v = line.split("=", 1)
        os.environ.setdefault(k.strip(), v.strip())
TOKEN, ADMIN = os.environ.get("BOT_TOKEN", ""), os.environ.get("ADMIN_ID", "")
API = f"https://api.telegram.org/bot{TOKEN}"
MENU = json.loads((HERE / "menu.json").read_text(encoding="utf-8"))
LEADS = HERE / "заявки.csv"
waiting: dict[int, str] = {}  # чат → выбранная услуга, ждём телефон


def call(method: str, **params) -> dict:
    r = requests.post(f"{API}/{method}", json=params, timeout=60)
    r.raise_for_status()
    return r.json()["result"]


def keyboard() -> dict:
    return {"inline_keyboard": [[{"text": f"{s['name']} — {s['price']}", "callback_data": s["name"][:60]}] for s in MENU["services"]]}


def on_update(u: dict) -> None:
    if q := u.get("callback_query"):
        chat = q["message"]["chat"]["id"]
        waiting[chat] = q["data"]
        call("answerCallbackQuery", callback_query_id=q["id"])
        call("sendMessage", chat_id=chat, text=f"«{q['data']}». Напишите телефон и удобное время.")
        return
    msg = u.get("message") or {}
    chat, text = msg.get("chat", {}).get("id"), (msg.get("text") or "").strip()
    if not chat:
        return
    if chat in waiting and text and not text.startswith("/"):
        service = waiting.pop(chat)
        new = not LEADS.is_file()
        with LEADS.open("a", encoding="utf-8-sig", newline="") as f:
            w = csv.writer(f, delimiter=";")
            if new:
                w.writerow(["время", "услуга", "контакт", "telegram"])
            w.writerow([time.strftime("%Y-%m-%d %H:%M"), service, text, msg.get("from", {}).get("username", "")])
        call("sendMessage", chat_id=chat, text=MENU["thanks"])
        if ADMIN:
            call("sendMessage", chat_id=ADMIN, text=f"Новая заявка: {service}\n{text}")
        return
    call("sendMessage", chat_id=chat, text=MENU["hello"], reply_markup=keyboard())


def main() -> None:
    if not TOKEN:
        raise SystemExit("нет BOT_TOKEN в .env")
    offset = 0
    while True:
        try:
            for u in call("getUpdates", offset=offset, timeout=50):
                offset = u["update_id"] + 1
                on_update(u)
        except requests.RequestException as e:  # нет сети — ждём и пробуем снова
            print("сеть:", e)
            time.sleep(10)


if __name__ == "__main__":
    main()
