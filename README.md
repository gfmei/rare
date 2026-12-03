# RARE: Action-aware visual steering for world-action models

Guofeng Mei, Zanxi Ruan, Qinfeng Xiao, Jaime Corsetti, Chenhan Jiang, Marco Cristani, Yiming Wang, Fabio Poiesi

**[Project website](https://tev-fbk.github.io/rare/)** · **[Paper and supplement](https://arxiv.org/abs/2612.03768)** · **[Video](https://tev-fbk.github.io/rare/#video)**

RARE (Relevance-supervised Action-aware Rotation of Encoder features) makes visual tokens more informative for the instructed action. Instruction-conditioned, bounded feature rotations adapt a frozen visual encoder while retaining its spatial grid and token count. Demonstration-derived observed-change and action-sensitivity targets teach where to steer.

Across all 50 RoboTwin 2.0 tasks, RARE improves over matched unsteered fine-tuning at every evaluated future-token budget, with a 4.3 percentage-point gain at 24 tokens. Deployment uses current images and the instruction, without future observations or a backward pass.

This repository currently contains the project website, paper, interactive result charts, and recorded rollout keyframes. Training and evaluation implementation is not part of this website release.

## Website development

The site is plain HTML, CSS and JavaScript. No build step is required.

```bash
python3 -m http.server 8765 --directory docs
```

Open http://localhost:8765/. See [docs/README.md](docs/README.md) for asset provenance, content sources and maintenance instructions. GitHub Pages publishes the `docs/` folder from `main` automatically.

## Citation

```bibtex
@misc{mei2026rare,
  title = {Action-aware visual steering for world-action models},
  author = {Mei, Guofeng and Ruan, Zanxi and Xiao, Qinfeng and Corsetti, Jaime and Jiang, Chenhan and Cristani, Marco and Wang, Yiming and Poiesi, Fabio},
  year = {2026},
  eprint = {2612.03768},
  archivePrefix = {arXiv},
  primaryClass = {cs.CV},
  url = {https://arxiv.org/abs/2612.03768}
}
```
