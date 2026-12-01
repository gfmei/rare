"""Export existing paper artwork and recorded frames for the static project page.

uv run --with pymupdf --with pillow python docs/tools/export_assets.py \
  --paper-pdf /path/to/compiled/arxiv.pdf
No model execution or generated research imagery is involved.
"""
import argparse
import hashlib
import io
import json
from pathlib import Path
import shutil

import pymupdf
from PIL import Image

SITE = Path(__file__).resolve().parents[1]
PAPER = SITE.parent / "6a5754b400c83c7bb746dd2e"
ASSETS = SITE / "assets"


def main():
    global PAPER
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--paper-pdf", type=Path, required=True)
    parser.add_argument("--paper-dir", type=Path, default=PAPER)
    args = parser.parse_args()
    PAPER = args.paper_dir.resolve()
    provenance = {}

    def record(destination, source, **details):
        provenance[str(destination.relative_to(SITE))] = {
            "source": str(source.relative_to(PAPER)) if source.is_relative_to(PAPER) else "Compiled arxiv.tex (author preprint)",
            "source_sha256": hashlib.sha256(source.read_bytes()).hexdigest(),
            **details,
        }

    def render(name, target, width, page=0, alpha=False):
        source = PAPER / "figures" / name
        destination = ASSETS / target
        destination.parent.mkdir(parents=True, exist_ok=True)
        with pymupdf.open(source) as doc:
            pix = doc[page].get_pixmap(matrix=pymupdf.Matrix(width / doc[page].rect.width, width / doc[page].rect.width), alpha=alpha)
            Image.frombytes("RGBA" if alpha else "RGB", (pix.width, pix.height), pix.samples).save(destination, lossless=True)
        record(destination, source, page=page + 1, processing="Rendered original PDF; lossless WebP")

    render("teaser_v12.pdf", "figures/teaser.webp", 2400)
    render("overview_wam_v8.pdf", "figures/overview.webp", 2400)
    for label, page in [("handover-predicted", 3), ("handover-observed", 4), ("bowls-predicted", 6), ("bowls-observed", 7)]:
        render("relevance_panels.pdf", f"figures/{label}.webp", 400, page=page)
    render("relevance_panels.pdf", "figures/relevance-scale.webp", 800, page=12)
    for name in ("hkust", "reykjavik"):
        render(f"affiliations/{name}.pdf", f"logos/{name}.webp", 500, alpha=True)
    for name in ("fbk", "verona", "tencent"):
        source = PAPER / f"figures/affiliations/{name}.png"
        destination = ASSETS / f"logos/{name}.webp"
        img = Image.open(source).convert("RGBA")
        img = img.crop(img.getbbox())
        img.thumbnail((600, 180))
        img.save(destination, lossless=True)
        record(destination, source, processing="Transparent outer padding trimmed; resized preserving aspect ratio; lossless WebP")

    raw = json.loads((PAPER / "figures/frames/scenes.json").read_text())
    names = ["place_empty_cup_4300000", "stamp_seal_4300006", "scan_object_4300090", "handover_mic_4300006", "put_bottles_dustbin_4300006", "blocks_ranking_size_4300004"]
    scenes = []
    for name in names:
        scene = raw["scenes"][name]
        source = PAPER / "figures/frames" / scene["figure"]
        frames = {}
        with pymupdf.open(source) as doc:
            images = doc[0].get_image_info(xrefs=True)
            ys = sorted({round(item["bbox"][1], 1) for item in images})
            assert len(ys) == 4, f"Unexpected rollout rows in {source}"
            for key, y in zip(["rt", "dense", "ours", "ours240"], ys):
                row = sorted([item for item in images if round(item["bbox"][1], 1) == y], key=lambda item: item["bbox"][0])
                assert len(row) in (5, 6), f"Unexpected columns in {source}"
                frames[key] = []
                for step, item in zip(scene["steps"], row[:4]):
                    destination = ASSETS / "rollouts" / f"{name}-{key}-{step}.webp"
                    embedded = doc.extract_image(item["xref"])
                    img = Image.open(io.BytesIO(embedded["image"])).convert("RGB")
                    assert img.size == (287, 216)
                    img.save(destination, lossless=True)
                    assert Image.open(destination).tobytes() == img.tobytes()
                    record(destination, source, xref=item["xref"], step=step, checkpoint_sha256=scene["rollout"][key]["checkpoint_sha256"], processing="Original embedded RGB pixels, losslessly re-encoded; no retouching")
                    frames[key].append(str(destination.relative_to(SITE)))
        scenes.append({"id": name, "task": scene["task"], "instruction": scene["instruction"], "steps": scene["steps"], "outcomes": scene["rollout"], "frames": frames})
    (SITE / "scenes.js").write_text("// Recorded visualization reruns, not benchmark aggregates. See assets/provenance.json.\nwindow.RARE_SCENES = " + json.dumps(scenes, indent=2) + ";\n")
    with pymupdf.open(args.paper_pdf) as doc:
        assert doc.metadata["title"] == "Action-aware visual steering for world-action models"
        assert "Guofeng Mei" in doc[0].get_text()
        assert "Anonymous CVPR submission" not in doc[0].get_text()
    destination = ASSETS / "rare-paper.pdf"
    shutil.copyfile(args.paper_pdf, destination)
    record(destination, args.paper_pdf, processing="Unmodified compiled author preprint, including supplement")
    (ASSETS / "provenance.json").write_text(json.dumps({"paper": PAPER.name, "assets": provenance}, indent=2) + "\n")
    print(f"Exported {len(provenance)} assets and {len(scenes)} recorded scenes.")


if __name__ == "__main__":
    main()
