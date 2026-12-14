#!/usr/bin/env python3
"""Помощник «Орбиты» для ПК (Windows, macOS, Linux): отдаёт странице имя активной программы и трек плеера.
macOS: потребуется разрешить терминалу «Универсальный доступ/Автоматизацию».
Linux (X11): нужны xdotool и, для музыки, playerctl. На Wayland активное окно недоступно.
Слушает только 127.0.0.1, пускает по токену, перед стартом требует явного разрешения.
Запуск: python orbit_agent.py [--titles] [--port 47831]
Без --titles заголовок окна не читается."""
import ctypes
import json
import os
import secrets
import subprocess
import sys
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import parse_qs, urlparse

PORT = 47831
if '--port' in sys.argv:
    PORT = int(sys.argv[sys.argv.index('--port') + 1])
TITLES = '--titles' in sys.argv
TOKEN = secrets.token_urlsafe(9)


def run(*cmd):
    """Вывод команды или пустая строка."""
    try:
        return subprocess.run(cmd, capture_output=True, text=True, timeout=2).stdout.strip()
    except (OSError, subprocess.SubprocessError):
        return ''


def foreground_mac():
    exe = run('osascript', '-e', 'tell application "System Events" to get name of first process whose frontmost is true')
    title = run('osascript', '-e', 'tell application "System Events" to get name of front window of (first process whose frontmost is true)') if TITLES else ''
    return exe, title


def foreground_linux():
    wid = run('xdotool', 'getactivewindow')
    pid = run('xdotool', 'getwindowpid', wid) if wid else ''
    exe = ''
    if pid.isdigit():
        try:
            with open('/proc/%s/comm' % pid, encoding='utf8') as f:
                exe = f.read().strip()
        except OSError:
            pass
    return exe, run('xdotool', 'getwindowname', wid) if TITLES and wid else ''


PLAYERS_WIN = ('spotify.exe', 'aimp.exe', 'foobar2000.exe', 'vlc.exe', 'winamp.exe')


def clean_track(exe, title):
    """Заголовок окна плеера -> название трека; пусто, если ничего не играет."""
    for tail in (' - VLC media player', ' - Winamp', ' [foobar2000]'):
        if title.endswith(tail):
            title = title[:-len(tail)]
    idle = ('', 'spotify', 'spotify free', 'spotify premium', 'advertisement', 'aimp', 'vlc media player', 'foobar2000', 'winamp')
    if title.strip().lower() in idle or (exe == 'spotify.exe' and ' - ' not in title):
        return ''
    return title.strip()[:120]


def exe_of(pid):
    k32 = ctypes.windll.kernel32
    handle = k32.OpenProcess(0x1000, False, pid)
    if not handle:
        return ''
    try:
        buf = ctypes.create_unicode_buffer(520)
        size = ctypes.c_ulong(520)
        return os.path.basename(buf.value) if k32.QueryFullProcessImageNameW(handle, 0, buf, ctypes.byref(size)) else ''
    finally:
        k32.CloseHandle(handle)


def music_win():
    u32 = ctypes.windll.user32
    found = []

    @ctypes.WINFUNCTYPE(ctypes.c_bool, ctypes.c_void_p, ctypes.c_void_p)
    def each(hwnd, _):
        if u32.IsWindowVisible(hwnd) and u32.GetWindowTextLengthW(hwnd):
            pid = ctypes.c_ulong()
            u32.GetWindowThreadProcessId(hwnd, ctypes.byref(pid))
            exe = exe_of(pid.value).lower()
            if exe in PLAYERS_WIN:
                buf = ctypes.create_unicode_buffer(512)
                u32.GetWindowTextW(hwnd, buf, 512)
                track = clean_track(exe, buf.value)
                if track:
                    found.append(track)
        return True

    u32.EnumWindows(each, 0)
    return found[0] if found else ''


def music():
    """Название играющего трека «Исполнитель - Песня» или пустая строка."""
    if os.name == 'nt':
        return music_win()
    if sys.platform == 'darwin':
        for app in ('Spotify', 'Music'):
            track = run('osascript', '-e', 'if application "%s" is running then tell application "%s" to if player state is playing then return (artist of current track) & " - " & (name of current track)' % (app, app))
            if track:
                return track[:120]
        return ''
    if run('playerctl', 'status') != 'Playing':
        return ''
    return run('playerctl', 'metadata', '--format', '{{artist}} - {{title}}').strip(' -')[:120]


def foreground():
    """(имя exe, заголовок) активного окна; пустые строки, если не получилось."""
    if sys.platform == 'darwin':
        return foreground_mac()
    if os.name != 'nt':
        return foreground_linux()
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
        track = music() if parse_qs(url.query).get('music', [''])[0] == '1' else ''
        body = json.dumps({'exe': exe, 'title': title, 'music': track}, ensure_ascii=False).encode('utf-8')
        self.send_response(200)
        self._cors()
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args):
        pass


def main():
    print('Помощник Орбиты будет отдавать странице имя активной программы, трек плеера' + (' и заголовок окна' if TITLES else '') + '.')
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
