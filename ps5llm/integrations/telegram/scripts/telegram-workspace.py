"""Local-only workspace worker. All file parsing and commands run as SANDBOX_UID."""

import base64
import json
import os
from pathlib import Path
import re
import resource
import signal
import socket
import stat
import subprocess
import sys
import tempfile
import xml.etree.ElementTree as ET
from zipfile import ZipFile


SANDBOX_UID = 10001
WORK = Path("/work")
SKILLS = Path("/skills")
SOCKET = Path("/ipc/workspace.sock")
MAX_FILE = 12_000_000
MAX_WIRE = 16_100_000
MAX_TEXT = 7000
OFFICE_PARTS = {
    ".docx": r"word/(document|header\d+|footer\d+)\.xml",
    ".pptx": r"ppt/slides/slide\d+\.xml",
    ".xlsx": r"xl/(sharedStrings|worksheets/sheet\d+)\.xml",
}
ENV = {"PATH": "/usr/local/bin:/usr/bin:/bin", "HOME": "/tmp", "LANG": "C.UTF-8",
       "GIT_CONFIG_NOSYSTEM": "1", "PYTHONUTF8": "1"}


def workspace_path(value):
    if not isinstance(value, str) or not value or len(value) > 500 or Path(value).is_absolute():
        raise ValueError("Use a relative workspace path.")
    path = (WORK / value).resolve()
    if not path.is_relative_to(WORK):
        raise ValueError("The path must stay inside the workspace.")
    return path


def file_bytes(path):
    fd = os.open(path, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK)
    with os.fdopen(fd, "rb") as file:
        info = os.fstat(file.fileno())
        if not stat.S_ISREG(info.st_mode) or info.st_size > MAX_FILE:
            raise ValueError("Use a regular file no larger than 12 MB.")
        return file.read(MAX_FILE + 1)


def office_text(path):
    with ZipFile(path) as archive:
        parts = [part for part in archive.infolist()
                 if re.fullmatch(OFFICE_PARTS[path.suffix.lower()], part.filename)]
        if not parts:
            raise ValueError("No readable Office document content found.")
        if len(parts) > 100 or sum(part.file_size for part in parts) > 4_000_000:
            raise ValueError("The Office document has too much content to extract safely.")
        parts.sort(key=lambda part: [int(piece) if piece.isdigit() else piece
                                     for piece in re.split(r"(\d+)", part.filename)])
        if path.suffix.lower() == ".xlsx":
            return spreadsheet_text(archive, parts)
        sections = []
        for part in parts:
            root = ET.fromstring(archive.read(part))
            lines = ["".join(text.text or "" for text in paragraph.findall(".//{*}t"))
                     for paragraph in root.findall(".//{*}p")]
            sections.append("\n".join(filter(None, lines)))
        return "\n\n".join(sections)


def spreadsheet_text(archive, parts):
    shared = []
    sections = []
    for part in parts:
        root = ET.fromstring(archive.read(part))
        if part.filename == "xl/sharedStrings.xml":
            shared = ["".join(text.text or "" for text in item.findall(".//{*}t"))
                      for item in root.findall("{*}si")]
            continue
        rows = [Path(part.filename).stem]
        for row in root.findall(".//{*}row"):
            cells = []
            for cell in row.findall("{*}c"):
                value = cell.findtext("{*}v", default="")
                kind = cell.get("t")
                if kind == "s" and value.isdigit() and int(value) < len(shared):
                    value = shared[int(value)]
                elif kind == "inlineStr":
                    value = "".join(text.text or "" for text in cell.findall(".//{*}t"))
                if value:
                    cells.append(f"{cell.get('r', '?')}: {value}")
            if cells:
                rows.append(" | ".join(cells))
        sections.append("\n".join(rows))
    return "\n\n".join(sections)


def read_text(path, start):
    data = file_bytes(path)
    suffix = path.suffix.lower()
    if suffix in OFFICE_PARTS:
        text = office_text(path)
    elif suffix == ".pdf":
        text = extract(["pdftotext", "-l", "60", str(path), "-"])
    elif suffix in {".png", ".jpg", ".jpeg", ".webp", ".tif", ".tiff", ".bmp", ".gif"}:
        text = extract(["tesseract", str(path), "stdout", "-l", "eng+ara"])
    else:
        encoding = "utf-16" if data.startswith((b"\xff\xfe", b"\xfe\xff")) else "utf-8-sig"
        try:
            text = data.decode(encoding)
        except UnicodeDecodeError:
            raise ValueError("This file has no supported text format. Use Bash for other formats.") from None
        if "\0" in text:
            raise ValueError("This file has no supported text format.")
    if not text.strip():
        raise ValueError("No text found. Scanned PDFs and visual details are not supported.")
    if type(start) is not int or start < 1:
        raise ValueError("start_line must be a positive integer.")
    lines = text.splitlines()
    shown = []
    size = 0
    for index, line in enumerate(lines[start - 1:start + 119], start):
        entry = f"{index}: {line[:1800]}" + (" … [long line truncated]" if len(line) > 1800 else "")
        size += len(entry)
        if size > MAX_TEXT:
            break
        shown.append(entry)
    next_line = start + len(shown)
    return {"text": "\n".join(shown), "next_line": next_line if next_line <= len(lines) else None}


def extract(command):
    with tempfile.TemporaryFile() as output:
        result = subprocess.run(command, stdin=subprocess.DEVNULL, stdout=output,
                                stderr=subprocess.DEVNULL, timeout=20, check=False)
        if result.returncode:
            raise ValueError("Could not extract text from this file.")
        output.seek(0)
        return output.read(1_000_000).decode("utf-8", errors="replace")


def do_file_request(request):
    action = request["action"]
    if action == "skills":
        if not request.get("name"):
            return {"skills": sorted(p.parent.name for p in SKILLS.glob("*/SKILL.md")
                                     if p.resolve().is_relative_to(SKILLS) and p.is_file())[:50]}
        name = request["name"]
        if not re.fullmatch(r"[a-zA-Z0-9_-]{1,80}", name):
            raise ValueError("Use a skill name from the list.")
        path = (SKILLS / name / "SKILL.md").resolve()
        if not path.is_relative_to(SKILLS):
            raise ValueError("Skill is outside the approved directory.")
        return read_text(path, request.get("start_line", 1))

    path = workspace_path(request["path"])
    if action == "read":
        return read_text(path, request.get("start_line", 1))
    if action == "export":
        return {"name": path.name, "data": base64.b64encode(file_bytes(path)).decode("ascii")}
    if action in {"write", "upload"}:
        data = (base64.b64decode(request["data"], validate=True) if action == "upload"
                else request["text"].encode("utf-8"))
        if len(data) > MAX_FILE or path == WORK:
            raise ValueError("Provide a file path and at most 12 MB of data.")
        path.parent.mkdir(parents=True, exist_ok=True)
        # Replace rather than following a link or leaving a partial file behind.
        with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as draft:
            try:
                draft.write(data)
                draft.flush()
                os.replace(draft.name, path)
            finally:
                Path(draft.name).unlink(missing_ok=True)
        return {"path": str(path.relative_to(WORK)), "bytes": len(data)}
    raise ValueError("Unknown workspace operation.")


def limit_files():
    resource.setrlimit(resource.RLIMIT_FSIZE, (MAX_WIRE, MAX_WIRE))
    resource.setrlimit(resource.RLIMIT_CORE, (0, 0))


def clean_processes():
    # The command can fork or detach. Every process it creates retains this UID.
    for _ in range(5):
        found = False
        for proc in Path("/proc").glob("[0-9]*"):
            try:
                status = (proc / "status").read_text()
                uid = re.search(r"^Uid:\s+(\d+)", status, re.M)
                if uid and int(uid[1]) == SANDBOX_UID and not re.search(r"^State:\s+Z", status, re.M):
                    os.kill(int(proc.name), signal.SIGKILL)
                    found = True
            except (ProcessLookupError, FileNotFoundError):
                pass
        if not found:
            break


def run(request):
    shell = request["action"] == "bash"
    if shell:
        command = request["command"]
        if not isinstance(command, str) or not command.strip() or len(command) > 8000:
            raise ValueError("Provide a Bash command up to 8,000 characters.")
        args = ["/bin/bash", "--noprofile", "--norc", "-c", command]
    else:
        args = [sys.executable, "-I", __file__, "--file-request"]
    with tempfile.TemporaryFile() as output:
        proc = subprocess.Popen(
            args, cwd=WORK, env=ENV, user=SANDBOX_UID, group=SANDBOX_UID, extra_groups=[],
            stdin=subprocess.DEVNULL if shell else subprocess.PIPE,
            stdout=output, stderr=output if shell else subprocess.DEVNULL,
            preexec_fn=limit_files,
        )
        try:
            body = None if shell else json.dumps(request).encode()
            proc.communicate(body, timeout=25)
        except subprocess.TimeoutExpired:
            return {"error": "Workspace operation timed out after 25 seconds."}
        finally:
            clean_processes()
            proc.wait()
        output.seek(0)
        if shell:
            text = output.read(MAX_TEXT + 1)
            return {"exit_code": proc.returncode, "output": text[:MAX_TEXT].decode(errors="replace"),
                    "truncated": len(text) > MAX_TEXT}
        return json.load(output) if proc.returncode == 0 else {"error": "Workspace file operation failed."}


def main():
    os.umask(0o077)
    SOCKET.parent.chmod(0o700)
    SOCKET.unlink(missing_ok=True)
    (WORK / "uploads").mkdir(exist_ok=True)
    os.chown(WORK / "uploads", SANDBOX_UID, SANDBOX_UID)
    with socket.socket(socket.AF_UNIX, socket.SOCK_STREAM) as listener:
        listener.bind(str(SOCKET))
        listener.listen(4)
        while True:
            conn, _ = listener.accept()
            with conn:
                conn.settimeout(5)
                try:
                    line = conn.makefile("rb").readline(MAX_WIRE + 1)
                    if len(line) > MAX_WIRE:
                        raise ValueError("Workspace request is too large.")
                    result = run(json.loads(line))
                except (OSError, ValueError, KeyError, TypeError):
                    result = {"error": "Invalid workspace request or unavailable workspace."}
                try:
                    conn.sendall(json.dumps(result).encode() + b"\n")
                except OSError:
                    pass


if __name__ == "__main__":
    if sys.argv[1:] == ["--file-request"]:
        try:
            print(json.dumps(do_file_request(json.load(sys.stdin))))
        except ValueError as error:
            print(json.dumps({"error": str(error)}))
        except (OSError, TypeError, KeyError, ET.ParseError, subprocess.TimeoutExpired):
            print(json.dumps({"error": "Could not open, extract, or save that workspace file."}))
    else:
        main()
