#!/usr/bin/env python3
"""Помощник «Орбиты» для ПК (Windows): отдаёт странице имя активной программы.
Слушает только 127.0.0.1, пускает по токену, перед стартом требует явного разрешения.
Запуск: python orbit_agent.py [--titles] [--port 47831]
Без --titles заголовок окна не читается."""
import ctypes
import json
import os
import secrets
import sys
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import parse_qs, urlparse

PORT = 47831
if '--port' in sys.argv:
    PORT = int(sys.argv[sys.argv.index('--port') + 1])
TITLES = '--titles' in sys.argv
TOKEN = secrets.token_urlsafe(9)


def foreground():
    """(имя exe, заголовок) активного окна; пустые строки, если не получилось."""
    if os.name != 'nt':
        return '', ''
    u32, k32 = ctypes.windll.user32, ctypes.windll.kernel32
    hwnd = u32.GetForegroundWindow()
    if not hwnd:
        return '', ''
    pid = ctypes.c_ulong()
    u32.GetWindowThreadProcessId(hwnd, ctypes.byref(pid))
    exe = ''
    handle = k32.OpenProcess(0x1000, False, pid.value)  # PROCESS_QUERY_LIMITED_INFORMATION
    if handle:
        try:
            buf = ctypes.create_unicode_buffer(520)
            size = ctypes.c_ulong(520)
            if k32.QueryFullProcessImageNameW(handle, 0, buf, ctypes.byref(size)):
                exe = os.path.basename(buf.value)
        finally:
            k32.CloseHandle(handle)
    title = ''
    if TITLES:
        tbuf = ctypes.create_unicode_buffer(512)
        u32.GetWindowTextW(hwnd, tbuf, 512)
        title = tbuf.value
    return exe, title


class Handler(BaseHTTPRequestHandler):
    def _cors(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', '*')
        self.send_header('Access-Control-Allow-Private-Network', 'true')

    def do_OPTIONS(self):
        self.send_response(204)
        self._cors()
        self.end_headers()

    def do_GET(self):
        url = urlparse(self.path)
        token = parse_qs(url.query).get('token', [''])[0]
        if url.path != '/activity' or not secrets.compare_digest(token, TOKEN):
            self.send_response(403)
            self._cors()
            self.end_headers()
            return
        exe, title = foreground()
        body = json.dumps({'exe': exe, 'title': title}, ensure_ascii=False).encode('utf-8')
        self.send_response(200)
        self._cors()
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args):
        pass


def main():
    if os.name != 'nt':
        print('Помощник работает только на Windows.')
        return
    print('Помощник Орбиты будет отдавать странице имя активной программы' + (' и заголовок окна' if TITLES else '') + '.')
    if input('Разрешить? (y/N): ').strip().lower() not in ('y', 'yes', 'д', 'да'):
        print('Отменено.')
        return
    print('Токен для Орбиты (вкладка «ПК»):', TOKEN)
    print('Слушаю 127.0.0.1:%d. Остановка: Ctrl+C.' % PORT)
    try:
        HTTPServer(('127.0.0.1', PORT), Handler).serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == '__main__':
    main()
