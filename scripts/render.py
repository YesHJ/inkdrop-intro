#!/usr/bin/env python3
"""将本地素材与确定性动画合成离线 HTML，可另导出 PNG 和无声 MP4。"""
import argparse
import base64
import json
import math
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile

ASSETS = Path(__file__).resolve().parent.parent / "assets"
MODULES = ("optics", "ink", "icons", "surface", "button", "player")


def read_brief(path):
    cfg = json.loads((ASSETS / "brief.json").read_text(encoding="utf-8"))
    if path:
        fields = json.loads(path.read_text(encoding="utf-8-sig"))
        if not isinstance(fields, dict):
            raise ValueError("配置根节点需为 JSON 对象")
        extra = fields.keys() - cfg.keys()
        if extra:
            raise ValueError(f"无法识别的字段 {sorted(extra)}")
        cfg.update(fields)
    for k in ("ink", "accent", "mint"):
        if not re.fullmatch("#[0-9a-fA-F]{6}", str(cfg[k])):
            raise ValueError(f"{k} 请使用 #rrggbb")
    for k in ("greeting", "name", "role", "action"):
        value = cfg[k]
        if not isinstance(value, str) or (not value.strip() and k != "role"):
            raise ValueError(f"{k} 需要文字，只有 role 可留空")
        cfg[k] = value.strip()
    seconds = cfg["duration"]
    if type(seconds) not in (int, float) or not math.isfinite(seconds) or seconds <= 0:
        raise ValueError("duration 应为正数，单位为秒")
    labels = cfg["surface"]
    if not isinstance(labels, list) or len(labels) != 5 or not all(
            isinstance(x, str) and x.strip() for x in labels):
        raise ValueError("surface 应为五个短标签")
    d = cfg["signature"]
    if not isinstance(d, str) or not re.fullmatch(
            r"\s*[Mm][0-9.eE+\s,CHLQSTVZAchlqstvza-]+", d):
        raise ValueError("signature 应为一笔连续的 SVG 路径 d 值，以 M 或 m 开头")
    paths = cfg["artwork"]
    if not isinstance(paths, list) or len(paths) != 4:
        raise ValueError("artwork 需要四项，不替换的位置填 null")
    for i, source in enumerate(paths):
        if source is None:
            continue
        if not isinstance(source, str) or not source or not path:
            raise ValueError("作品请填写本地文件路径或 null")
        image = path.parent / source
        subtype = {".png": "png", ".jpg": "jpeg", ".jpeg": "jpeg",
                   ".webp": "webp"}.get(image.suffix.lower())
        if not subtype:
            raise ValueError(f"仅接受本地 PNG、JPEG、WebP 文件，收到 {source}")
        data = image.read_bytes()
        valid = {"png": data.startswith(b"\x89PNG\r\n\x1a\n"),
                 "jpeg": data.startswith(b"\xff\xd8\xff"),
                 "webp": data[:4] == b"RIFF" and data[8:12] == b"WEBP"}
        if not valid[subtype]:
            raise ValueError(f"图片格式与扩展名不一致 {source}")
        paths[i] = f"data:image/{subtype};base64," + base64.b64encode(data).decode()
    return cfg


def make_page(cfg):
    template = (ASSETS / "player.html").read_text(encoding="utf-8")
    code = "\n".join((ASSETS / (name + ".js")).read_text(encoding="utf-8")
                     for name in MODULES)
    # 配置永远只作为数据，避免姓名或作品文案提前关闭 script 标签。
    data = json.dumps(cfg, ensure_ascii=True).replace("<", r"\u003c")
    return template.replace("/* MODULES */", code).replace("/* BRIEF */", data)


def export_video(target, duration, fps, capture):
    if not shutil.which("ffmpeg"):
        raise RuntimeError("导出视频需要含 libx264 编码器的 FFmpeg")
    frames = max(1, round(duration * fps))
    # 临时文件与最终目标同盘。中途失败时，保留 HTML，不留下半个 MP4。
    with tempfile.TemporaryDirectory(dir=target.parent) as tmp:
        temp = Path(tmp) / "movie.mp4"
        command = ["ffmpeg", "-loglevel", "error", "-f", "image2pipe",
                   "-framerate", str(fps), "-vcodec", "png", "-i", "pipe:0",
                   "-an", "-c:v", "libx264", "-preset", "fast", "-crf", "16",
                   "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(temp)]
        with subprocess.Popen(command, stdin=subprocess.PIPE) as proc:
            try:
                for i in range(frames):
                    proc.stdin.write(capture(i / fps))
                    if (i + 1) % (fps * 5) == 0:
                        print(f"  {(i + 1) / fps:g} / {duration:g} s", flush=True)
                proc.stdin.close()
                if proc.wait():
                    raise RuntimeError("FFmpeg 编码失败")
            except BaseException:
                proc.kill()
                raise
        temp.replace(target)
    print(target)


def render(args):
    cfg = read_brief(args.config)
    out = args.out.resolve()
    page_file = out / "index.html"
    targets = [page_file]
    if args.video:
        targets.append(out / "intro.mp4")
    photos = {}
    for t in args.stills or []:
        if not 0 <= t <= cfg["duration"]:
            raise ValueError("选帧时间超出视频范围")
        photos[t] = out / f"frame-{t:06.2f}.png"
    if len(set(photos.values())) != len(photos):
        raise ValueError("选帧时间请至少相隔 0.01 秒")
    for item in targets + list(photos.values()):
        if item.exists() and not args.replace:
            raise FileExistsError(f"{item} 已存在，请换目录或用 --replace 覆盖同名产物")
    out.mkdir(exist_ok=True, parents=True)
    page_file.write_text(make_page(cfg), encoding="utf-8")
    print(page_file, flush=True)
    if not (photos or args.video):
        return
    try:
        from playwright.sync_api import sync_playwright
    except ImportError as exc:
        raise RuntimeError("导出图片或视频需要 Python Playwright 和 Chromium") from exc

    with sync_playwright() as engine:
        browser = engine.chromium.launch(headless=True)
        page = browser.new_page()
        page.on("pageerror", lambda error: print(error, file=sys.stderr))
        page.goto(page_file.as_uri() + "?render")
        page.evaluate("async w => { await window.ready; window.setWidth(w); }", args.width)

        def capture(t):
            png = page.evaluate("""t => {
                window.seek(t);
                return document.querySelector('canvas').toDataURL("image/png").split(',')[1];
            }""", t)
            return base64.b64decode(png)

        for time, path in photos.items():
            path.write_bytes(capture(time))
            print(path)
        if args.video:
            export_video(out / "intro.mp4", cfg["duration"], args.fps, capture)
        browser.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, required=True, help="成片目录")
    parser.add_argument("--config", type=Path, help="JSON 配置，省略则使用虚构示例")
    parser.add_argument("--video", action="store_true", help="另导出无声 H.264 MP4")
    parser.add_argument("--stills", type=float, nargs="+", help="实时时间轴上的秒数，以空格分隔")
    parser.add_argument("--width", type=int, default=1440, help="输出宽度，4∶3，取 8 的倍数")
    parser.add_argument("--fps", type=int, default=30)
    parser.add_argument("--replace", action="store_true", help="允许覆盖本次生成的同名文件")
    args = parser.parse_args()
    if args.width < 8 or args.width % 8 or args.fps <= 0:
        parser.error("宽度应为 8 的正整数倍，帧率应为正整数")
    try:
        render(args)
    except Exception as error:
        sys.exit(f"生成未完成：{error}")


if __name__ == "__main__":
    main()
