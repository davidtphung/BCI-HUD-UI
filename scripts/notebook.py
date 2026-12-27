"""Render the percent-format lesson to a public Jupyter notebook without running code."""
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1] / "analysis" / "datasets"
cells = []
for block in (root / "lesson.py").read_text().split("# %%")[1:]:
    marker, body = block.split("\n", 1)
    markdown = marker.strip() == "[markdown]"
    if markdown:
        body = "\n".join(line.removeprefix("#").removeprefix(" ") for line in body.splitlines())
    cell = {
        "id": f"step-{len(cells):02d}",
        "metadata": {},
        "source": body.rstrip().splitlines(keepends=True),
        "cell_type": "markdown" if markdown else "code",
    }
    if not markdown:
        cell.update(outputs=[], execution_count=None)
    cells.append(cell)
notebook = {
    "metadata": {
        "kernelspec": {"name": "python3", "display_name": "Python 3", "language": "python"},
        "language_info": {"name": "python"},
    },
    "nbformat": 4,
    "nbformat_minor": 5,
    "cells": cells,
}
(root / "Ganglion.ipynb").write_text(json.dumps(notebook, indent=1, ensure_ascii=False) + "\n")
