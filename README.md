# Usama Ikram

**MS Candidate in Artificial Intelligence · DGIST (Daegu, Republic of Korea)**  
Graduate Researcher, [Intelligent Imaging and Vision Systems Laboratory (IIVS)](https://iivs.dgist.ac.kr/wordpress), [Daegu Gyeongbuk Institute of Science and Technology (DGIST)](https://www.dgist.ac.kr/)  
Advisor: Prof. Inkyu Moon

[Website](https://uikram.github.io/portfolio/) ·
[CV (PDF)](https://uikram.github.io/portfolio/assets/Usama_Ikram_CV.pdf) ·
[usamaikram@dgist.ac.kr](mailto:usamaikram@dgist.ac.kr) ·
[GitHub](https://github.com/uikram) ·
[LinkedIn](https://www.linkedin.com/in/usamaikram/)

---

## Overview

I build imaging and vision-language models and test them against what they are used for, from a cell’s dry mass to an answer’s grounding in visual evidence. My goal is multimodal AI that is grounded, measurable, and deployable in healthcare and the life sciences.

I am a graduate researcher in the [Intelligent Imaging and Vision Systems Laboratory](https://iivs.dgist.ac.kr/wordpress) at [DGIST](https://www.dgist.ac.kr/), advised by Prof. Inkyu Moon. My work adapts large pretrained models to new domains and then checks what they keep, what they lose, and whether they hold up where they are used: SAM-family segmentation models on quantitative phase images of cells, a network that recovers phase and cell masks directly from raw holograms, and CLIP and a generative vision-language model tested against the timing limit of a real-time control loop. With collaborators in Chile and Ireland, I also led a systematic review on paediatric type 1 diabetes. Before my MS, I spent almost two years in industry building computer vision, time-series, and embedded AI systems.

> **Prospective PhD (Fall 2027):** I am looking for a funded PhD position starting in Fall 2027 in multimodal AI, vision-language models, and computer vision for healthcare and biomedical imaging. I am also open to research collaborations.

---

## Core Research Thread

Across my graduate manuscripts (**M1–M4**), one empirical theme recurs: **a single good score can conceal rare-class failures, measurement errors, and deployment bottlenecks.**

1. **Rare Classes:** The model with the best per-cell phase accuracy (MobileNet-UNet, `93.4%` within 5% of reference integrated phase) stopped predicting two or three of four cell classes in two of three seeds; LoRA-adapted MobileSAM (`r = 32`) kept all four classes in every seed (**M2**).
2. **Measurement, Not Overlap:** Moving every reference boundary out by one pixel changed measured per-cell dry mass by `4.8%` while Dice stayed at `0.974` (**M1**); adding a cell-level integrated-phase preservation loss (cIPP) to Dice improved cells within 5% of reference integrated phase in all `12/12` paired runs per architecture (EdgeSAM `59.9% → 77.5%`; Holm-adjusted `p = 0.0029`) with no significant change in mean Dice (**M2**).
3. **Timing and Evidence:** A fluent generative VLM scored `51.25%` under linear probing against `85.95%` for CLIP and ran at `442.02 ms`—`11.7×` over the closed-loop `37.77 ms` stability bound (**M3**); across `57` paediatric T1D studies (`350` factor–study pairs), `75%` (`21/28`) of pairs in emotional wellbeing reached `p < 0.05` against `33%` (`56/170`) in physiology, a pattern that may reflect selective reporting and statistical power (**M4**).

---

## Publications & Manuscripts

All four are first-authored (`†` corresponding author). **One is published** (**M2**, *Applied Physics B: Lasers and Optics* **133**, 10 (2027), open access, [doi:10.1007/s00340-026-08762-6](https://doi.org/10.1007/s00340-026-08762-6)) and **three are under review or revision** (**M1**, **M3**, **M4**). Manuscripts under review are not publicly available; interactive demonstrations, charts, and figures are on the [website](https://uikram.github.io/portfolio/).

### Published

#### M2 · Physics-Aware Lightweight Segmentation for Quantitative Holographic Cell Analysis with Optical Mass Preservation
* **Authors:** **Usama Ikram**, Youhyun Kim, Inkyu Moon
* **Status:** **Published**, *Applied Physics B: Lasers and Optics* **133**, 10 (2027) · published online 15 December 2026 · open access (CC BY-NC-ND 4.0) · [Paper](https://doi.org/10.1007/s00340-026-08762-6) · [Public Code](https://github.com/uikram/Physics-Aware-Lightweight-Segmentation-for-Quantitative-Holographic-Cell-Analysis-with-Optical-Mass-)
* **Summary:** Treats each predicted cell boundary as the region over which phase is integrated into dry mass, adding a cell-level integrated-phase preservation loss (cIPP) to Dice for LoRA-adapted EdgeSAM, MobileSAM, and MobileNet-UNet across `315` runs (three architectures, four LoRA ranks and full fine-tuning, seven loss configurations, three seeds) on `248` phase maps (`66` test images, `2,563` scored cells).
* **Key Findings:**
  * Adding cIPP improved `12/12` paired runs per architecture (Holm-adjusted `p = 0.0029`; median gain `+16.4` percentage points for EdgeSAM, `+25.5` for MobileNet-UNet and `+1.5` for MobileSAM, where it was not significant with cells as the unit) with no significant change in mean Dice.
  * EdgeSAM cells within 5% of reference integrated phase rose from `59.9%` (Dice only) to `77.5%` (Dice + cIPP), outperforming `+ PMC + BGA` (`59.9%`) and full global IPP (`67.8%`).
  * MobileSAM (`r = 32`) achieved `90.9%` of cells within 5% while retaining all four classes in every seed; MobileNet-UNet (`93.4%`) lost two or three of four classes in two of three seeds.
  * Over `47` days of storage, predicted dry mass carried a storage-dependent bias that could be mistaken for biological change.

### Under Revision

#### M4 · Determinants of Glycemic Outcomes in Children and Adolescents with Type 1 Diabetes: A Systematic Review and Evidence Map
* **Authors:** **Usama Ikram**`†`, Abey Jose, Francisca C. Eyzaguirre, Alejandro Mac Cawley
* **Status:** Under revision, *Pediatric Diabetes* · PROSPERO `CRD420251045872` · [Interactive evidence map](https://uikram.github.io/portfolio/#lab)
* **Summary:** PROSPERO-registered systematic review with co-authors at the University of Limerick and Pontificia Universidad Católica de Chile, reported to PRISMA 2020 with two independent reviewers at every stage and MMAT quality appraisal. From `5,406` records identified in four databases and other sources, `57` studies were included, giving `350` factor–study pairs. These were organised into the **PEARL framework** (`48` determinants, 12 sub-domains, five domains). For every determinant the map records how many studies tested it, the direction of association, and the p-value tier reached.
* **Key Findings:**
  * Physiology holds `33.3%` of the determinants but `48.6%` of the evidence (`170/350` pairs).
  * Share of pairs reaching `p < 0.05` by domain: Emotional `75%` (`21/28`), Autonomy `68%` (`25/37`), Relationships `53%` (`24/45`), Lifestyle `51%` (`36/70`), and Physiology `33%` (`56/170`). The smaller the literature, the larger its share of significant results, which may reflect selective reporting and statistical power.
  * Duration of diabetes (`26` studies) was linked only to poorer control; sex (`33` studies) reached `p < 0.05` in only five, in no consistent direction.
  * Effect sizes were not extracted, so the map shows where evidence sits, not how large each effect is.

### Under Review

#### M3 · Delay-Aware Deployability of Multimodal Foundation Models for Real-Time Human-Robot Interaction
* **Authors:** **Usama Ikram**, Youhyun Kim, Inkyu Moon
* **Status:** Under review, *IEEE Transactions on Human-Machine Systems* · [Public Code](https://github.com/uikram/Delay_Aware_Deployability_Proof)
* **Summary:** Treats a foundation model’s inference latency as a transport delay inside a control loop, derives the analytical stability bound using a Padé approximation and the Routh–Hurwitz criterion (`37.77 ms` nominal; `18.76 ms` under `±50%` parameter variation), and benchmarks CLIP, LoRA-CLIP (`0.65%` trainable parameters), and a generative Frozen Prefix-LM in software-in-the-loop simulation.
* **Key Findings:**
  * Worst-case latency: merged LoRA-CLIP met the bound at `17.92 ms` (vs `27.01 ms` unmerged), whereas the Frozen Prefix-LM reached `442.02 ms` (`11.7×` over the bound), driven mainly by autoregressive decoding despite an `8.25 ms` visual encoder.
  * Across five datasets, LoRA-CLIP held linear-probe accuracy (`85.69%` vs `85.95%` base CLIP; `51.25%` for the generative VLM) while zero-shot accuracy rose `6.05` points on EuroSAT and fell `4.37` points on average on four object-centric datasets.

#### M1 · Joint Phase Reconstruction and Cell Segmentation from Raw Holograms for Per-Cell Dry-Mass Measurement
* **Authors:** **Usama Ikram**, Youhyun Kim, Inkyu Moon
* **Status:** Under review, *Optics and Lasers in Engineering* · [Public Code](https://github.com/uikram/End-to-End-Lightweight-Holographic-Reconstruction-and-Quantitative-Cell-Analysis)
* **Summary:** One `9.6M`-parameter dual-decoder network maps a raw off-axis or in-line hologram directly to a quantitative phase map and a cell mask in `8.39 ms`, followed by a fixed per-cell dry-mass measurement chain, evaluated on `800` fields of three human cancer cell lines under control and four drugs.
* **Key Findings:**
  * Reduced off-axis matched-cell dry-mass error from `22.0%` (tested classical pipeline) to `17.4%` at similar Dice, with detection recall of `0.912` for interior cells versus `0.212` at the field boundary.
  * Achieved `r = 0.867` phase recovery on in-line holograms where the tested classical reconstruction reached `r = −0.21`.
  * Showed that a one-pixel boundary shift changes dry mass by `4.8%` while Dice stays at `0.974`, and reported negative results where two measurement-aware losses increased dry-mass error beyond seed variation.

### Ongoing Research

* **Reliability-aware prioritisation of type 1 diabetes patients** *(with Prof. Alejandro Mac Cawley)*: Prioritising patients for appointments by clinical need rather than waiting time using the public MetaboNet dataset, with a planned second stage on allocating patients to hospitals and doctors. Ongoing; no results yet.

---

## Experience

| Role | Organisation & Period | Highlights |
|---|---|---|
| **Graduate Researcher** | IIVS Laboratory, DGIST, Daegu (`Aug 2025 – Present`) | Physics-aware segmentation and learned hologram reconstruction for quantitative phase imaging (`M1`, `M2`); representation and latency evaluation of VLMs inside real-time control loops (`M3`) |
| **International Collaboration** | PUC Chile & University of Limerick (`Aug 2025 – Present`) | Led a PROSPERO-registered systematic review of `57` studies on paediatric type 1 diabetes (`M4`); ongoing work on reliability-aware patient prioritisation |
| **AI and ML Scientist** | National Aerospace Science and Technology Park (NASTP), Rawalpindi (`Jul 2025 – Sep 2025`) | YOLO detection and ROI segmentation pipelines for defence surveillance; on-device inference on RK3588 embedded boards; LLM applicant scoring, CV-specific quiz generation, and inconsistency flagging; autoencoder and neural compression benchmarks |
| **AI Research Engineer** | Deep Chain Solutions, Islamabad (`Jul 2023 – Mar 2025`) | CNN, LSTM, and autoencoder models for time-series forecasting and Industry 4.0; vibration-based fault classification and reconstruction-error defect detection on injection-moulding machines; production-phase identification; Bluetooth trilateration; field sensor-to-collector data-loss diagnostics; client quality and scrap-reduction reporting |

---

## Education & Honours

* **MS in Artificial Intelligence (Thesis-Based)**, [DGIST](https://www.dgist.ac.kr/), Republic of Korea (`Aug 2025 – Aug 2027`, expected)  
  *Advisor:* Prof. Inkyu Moon · **GPA: 3.86 / 4.30** · *Coursework:* Optical Signal Processing (A+), Biomedical Programming (A+), Convex Optimization (A0), Deep Learning Lab (A0), Random Variables and Random Processes, Linear Systems.
* **Bachelor of Electrical Engineering**, [NUST](https://nust.edu.pk/) College of Electrical and Mechanical Engineering, Rawalpindi (`Sep 2019 – Jun 2023`)  
  **CGPA: 3.27 / 4.00** · *Thesis (A):* [Early detection of Alzheimer’s disease on edge devices](https://github.com/uikram/Early-Detection-of-Alzheimer-s-Disease) (Advisor: Dr Ahsan Shahzad).
* **Honours & Scholarships:**
  * DGIST Government Scholarship, DGIST (`Aug 2025 – Present`)
  * Certificate of Excellence, IoT Research and Development, Deep Chain Solutions (`2024`)
  * Certificate of Appreciation, Artificial Intelligence Department, Deep Chain Solutions (`2023`)

---

## Technical Skills & Languages

* **Deep learning:** CNNs, LSTMs, autoencoders, vision transformers; LoRA and PEFT fine-tuning; PyTorch, Hugging Face Transformers, TensorFlow
* **Computer vision:** Semantic and instance segmentation (SAM-family, U-Net), object detection (YOLO), Grad-CAM, LIME
* **Multimodal AI:** CLIP and generative vision-language models; zero-shot, few-shot, and linear-probe evaluation
* **Scientific imaging:** Quantitative phase imaging, off-axis and in-line hologram reconstruction, per-cell dry-mass measurement
* **Evaluation:** Multi-seed paired tests, permutation and bootstrap tests, Bland–Altman agreement, Padé / Routh–Hurwitz stability analysis, PRISMA 2020
* **Deployment & Programming:** Python, C++, CUDA, MATLAB, SQL, LaTeX; ONNX Runtime (FP16/FP32), latency and energy profiling, RK3588, Jetson Nano, Docker, Git
* **Languages:** English (IELTS Academic 7.5, CEFR C1); Urdu (native)

---

## Repository Structure

```text
.
├── .nojekyll                         # Serve static assets directly on GitHub Pages
├── index.html                        # Academic portfolio entry point
├── styles.css                        # Refined dark scientific theme & responsive layout
├── data.js                           # Single source of truth for bio, papers, metrics & CV data
├── common.css                        # Shared chart, lightbox, and scroll-reveal styles
├── common.js                         # Shared UI helpers, animated charts, and figure lightbox
├── viz.js                            # Interactive hologram, cell, grounding, and stream canvases
├── wave.js                           # WebGL scenes: simulated hologram-to-phase hero, boundary lab, wave field
├── scenes.js                         # Control loop, card previews & canvas fallbacks when WebGL is missing
├── evidence.js                       # M4 data: counts for all 48 factors and 350 factor–study pairs
├── pearl.js                          # M4 animated evidence map (four views) and factor table
├── app.js                            # Page assembly, Live Lab controls, case-study drawers & timeline
├── README.md                         # Repository documentation & research summary
└── assets/
    ├── Usama_Ikram_CV.pdf            # Curriculum Vitae (PDF)
    ├── profile.jpg                   # Profile portrait
    ├── favicon.svg                   # Browser tab icon
    ├── m1_fig1_pipeline_overview.png
    ├── m1_fig3_phase_predictions.png
    ├── m1_fig7_boundary_sensitivity.png
    ├── m2_fig1_framework.png
    ├── m2_fig3_objective_comparison.png
    ├── m2_fig7_dry_mass_agreement.png
    ├── m2_fig8_storage_time.png
    ├── m3_fig1_delay_framework.png
    ├── m3_fig2_step_response.png
    ├── m3_fig3_degradation_curves.png
    ├── m4_fig2_pearl_framework.png   # PEARL framework
    ├── m4_fig3_evidence_distribution.jpg
    └── m4_fig4_evidence_map.jpg
