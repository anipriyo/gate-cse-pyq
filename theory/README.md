# theory: related-theory notes

One short study note per practice topic (89 topics), shown in the app:
- under the solution after you answer a question (open by default),
- under the question before you answer (collapsed by default; notes never quote or solve a PYQ),
- in results review, and from the 📘 buttons on the Syllabus page.

Each note has: Key ideas, Formulas and facts, How to solve, Common traps, Quick example.

## Files

| File | Sections |
|---|---|
| `S1_engineering_mathematics.md` | Engineering Mathematics |
| `S2_S3_digital_logic_coa.md` | Digital Logic, Computer Organization and Architecture |
| `S4_S5_pds_algorithms.md` | Programming and Data Structures, Algorithms |
| `S6_S7_toc_compiler.md` | Theory of Computation, Compiler Design |
| `S8_S9_os_databases.md` | Operating System, Databases |
| `S10_GA_networks_aptitude.md` | Computer Networks, General Aptitude |

Format: `# <syllabus section>` lines, then `## <topic>` per note, with the topic name spelled exactly as in the database (`subject` / `topic`). Markdown subset: `###` headings, lists, bold/italic, inline code, fenced code, simple tables, KaTeX maths in `$...$` / `$$...$$`.

## How they were made

Written on 11 Dec 2026 by AI writer agents (Claude), one per file, each told to read the real PYQs for its topics so the notes cover what GATE asks, then reviewed for correctness. They are study aids, not an official source: if something looks wrong, fix the Markdown and rebuild.

## Rebuild

```bash
~/.venvs/analysis/bin/python scraper/build_theory.py   # writes site/data/theory.json; fails if a topic has no note or a heading is misspelt
```

If the syllabus mapping adds or renames a topic (`scraper/syllabus.py`), add or rename its note here.
