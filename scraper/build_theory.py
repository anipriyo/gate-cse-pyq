"""Build site/data/theory.json from the theory notes in theory/*.md.

Each note file has `# <Syllabus section>` lines and `## <topic>` lines; a topic's note is everything up to
the next `##` or `#` heading. Keys are "<section>||<topic>", the same keys the site uses for topics.

Checks (printed under "Problems"; exit code 1 if any):
  * every practice-pool topic in data/pyqs.json has a note
  * every note heading matches a real topic (catches typos)
  * no note is suspiciously short

Usage:  ~/.venvs/analysis/bin/python scraper/build_theory.py
"""
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
MIN_WORDS = 80


def parse(path):
    notes, section, topic, buf = {}, None, None, []

    def flush():
        if section and topic:
            notes[f"{section}||{topic}"] = "\n".join(buf).strip()

    for line in path.read_text().splitlines():
        m1 = re.match(r"^#\s+(.+?)\s*$", line)
        m2 = re.match(r"^##\s+(.+?)\s*$", line)
        if m2:
            flush()
            topic, buf = m2.group(1), []
        elif m1:
            flush()
            section, topic, buf = m1.group(1), None, []
        elif topic:
            buf.append(line)
    flush()
    return notes


def main():
    db = json.loads((ROOT / "data" / "pyqs.json").read_text())
    pool = {f"{q['subject']}||{q['topic']}" for q in db["questions"] if not q["mock_only"]}
    every = {f"{q['subject']}||{q['topic']}" for q in db["questions"]}
    notes, problems = {}, []
    files = sorted((ROOT / "theory").glob("*.md"))
    files = [f for f in files if f.name.lower() != "readme.md"]
    for f in files:
        for k, v in parse(f).items():
            if k in notes:
                problems.append(f"duplicate note {k} ({f.name})")
            notes[k] = v
    for k in sorted(pool - set(notes)):
        problems.append(f"missing note: {k}")
    for k in sorted(set(notes) - every):
        problems.append(f"note for unknown topic (typo?): {k}")
    for k, v in notes.items():
        if len(v.split()) < MIN_WORDS:
            problems.append(f"short note ({len(v.split())} words): {k}")
    out = {"generated_from": [f.name for f in files], "notes": notes}
    (ROOT / "site" / "data" / "theory.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")))
    words = sum(len(v.split()) for v in notes.values())
    print(f"{len(notes)} notes ({words} words) from {len(files)} files; practice topics covered: "
          f"{len(pool & set(notes))}/{len(pool)}")
    print(f"Problems: {len(problems)}")
    for p in problems:
        print("   ", p)
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
