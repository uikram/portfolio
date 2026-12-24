# Usama Ikram

Graduate Researcher, [Intelligent Imaging and Vision Systems Laboratory](https://iivs.dgist.ac.kr/wordpress), [DGIST](https://www.dgist.ac.kr/), Republic of Korea  
Advisor: Prof. [Inkyu Moon](https://scholar.dgist.ac.kr/researcher/0996df41-a277-4a0e-b27f-cceb47712156)

[Website](https://uikram.github.io/portfolio/) | [CV (PDF)](https://uikram.github.io/portfolio/assets/Usama_Ikram_CV.pdf) | [usamaikram@dgist.ac.kr](mailto:usamaikram@dgist.ac.kr) | [LinkedIn](https://www.linkedin.com/in/usamaikram/)

I build and test imaging and vision-language models. I check whether they work for their actual use, such as measuring a cell’s dry mass or responding in time inside a control loop. I want to work on multimodal AI for healthcare and the life sciences.

My work adapts large pretrained models to new domains and then checks what they keep, what they lose, and whether they hold up where they are used. Before my MS, I spent almost two years in industry building computer vision, time-series and embedded AI systems.

I am open to international collaborations.

## Publications and manuscripts

I am first author on all four. One is published, two are under review and one is under revision. † marks the corresponding author where it is me.

### [1] Segmentation that keeps a cell’s dry mass right

**Usama Ikram**, Youhyun Kim, [Inkyu Moon](https://scholar.dgist.ac.kr/researcher/0996df41-a277-4a0e-b27f-cceb47712156). *Physics-Aware Lightweight Segmentation for Quantitative Holographic Cell Analysis with Optical Mass Preservation.* Applied Physics B 133, 10 (2027). **Published**, open access. [Paper](https://doi.org/10.1007/s00340-026-08762-6) | [Code](https://github.com/uikram/Physics-Aware-Lightweight-Segmentation-for-Quantitative-Holographic-Cell-Analysis-with-Optical-Mass-)

Dry mass is read from the phase inside a cell’s outline, so a small error in the outline changes the measurement. I added a loss term (cIPP) that keeps the phase inside each cell close to the reference, and tested it on EdgeSAM, MobileSAM and MobileNet-UNet in 315 training runs.

- The new loss put more cells within 5% of the reference integrated phase in all 36 paired LoRA runs, with no significant change in mean Dice.
- On average over 12 runs per model, the share of cells within 5% rose from 59.9% to 77.5% for EdgeSAM, from 71.8% to 93.8% for MobileNet-UNet and from 84.9% to 91.0% for MobileSAM. The MobileSAM gain was not significant with cells as the unit.
- At its selected rank, MobileNet-UNet measured phase best (93.4% of cells within 5%) but lost two or three of the four cell classes in two of three seeds. MobileSAM reached 90.9% and kept all four classes in every seed.
- Over 47 days of blood storage, the predicted dry mass drifted away from the reference. Without a reference, this could be mistaken for a biological change.

### [2] Raw hologram to phase and cell masks in one network

**Usama Ikram**, Youhyun Kim, [Inkyu Moon](https://scholar.dgist.ac.kr/researcher/0996df41-a277-4a0e-b27f-cceb47712156). *Joint Phase Reconstruction and Cell Segmentation from Raw Holograms for Per-Cell Dry-Mass Measurement.* Optics and Lasers in Engineering. **Under review**. [Code](https://github.com/uikram/End-to-End-Lightweight-Holographic-Reconstruction-and-Quantitative-Cell-Analysis)

One network with 9.6M parameters takes a raw hologram and returns the phase map and the cell mask. A fixed calculation then gives the dry mass of each cell. The data are 800 fields of three human cancer cell lines, under control conditions and four drugs.

- Dry-mass error on matched cells was 17.4%, against 22.0% for the classical pipeline I tested, at similar Dice.
- The network found 91.2% of the cells inside the field but only 21.2% of those at its edge (59.3% overall).
- On in-line holograms, one training run recovered the phase at r = 0.867. The classical reconstruction I tested gave r = −0.21.
- Moving every reference outline out by one pixel changed the dry mass by 4.8% while Dice stayed at 0.974.
- Two loss terms meant to protect the measurement made the dry-mass error slightly worse. The paper reports this too.
- The network runs in 8.39 ms per field on an RTX A5000 (ONNX Runtime, FP16).

### [3] When a vision-language model is too slow for a control loop

**Usama Ikram**, Youhyun Kim, [Inkyu Moon](https://scholar.dgist.ac.kr/researcher/0996df41-a277-4a0e-b27f-cceb47712156). *Delay-Aware Deployability of Multimodal Foundation Models for Real-Time Human-Robot Interaction.* IEEE Transactions on Human-Machine Systems. **Under review**. [Code](https://github.com/uikram/Delay_Aware_Deployability_Proof)

Model delay can make a control loop unstable. I derived the longest delay the loop can take, using a Padé approximation and the Routh–Hurwitz criterion, and compared CLIP, LoRA-CLIP and a generative Frozen Prefix-LM against it. This was checked in simulation, not on a robot.

- The limit is 37.77 ms, or 18.76 ms in the worst case when the body parameters vary by ±50%.
- Worst-case latency was 17.92 ms for merged LoRA-CLIP, 27.01 ms unmerged and 442.02 ms for the generative model.
- Linear-probe accuracy, averaged over five datasets, was 85.95% for CLIP, 85.69% for LoRA-CLIP and 51.25% for the generative model.
- With LoRA, zero-shot accuracy rose by 6.05 points on EuroSAT and fell by 4.37 points on average on the other four datasets.

### [4] What has been linked to blood glucose in children with type 1 diabetes

**Usama Ikram**†, [Abey Jose](https://pure.ul.ie/en/persons/abey-jose/), Francisca C. Eyzaguirre, [Alejandro Mac Cawley](https://sites.google.com/ing.puc.cl/amaccawley/inicio). *Determinants of Glycemic Outcomes in Children and Adolescents with Type 1 Diabetes: A Systematic Review and Evidence Map.* Pediatric Diabetes. **Under revision**. PROSPERO CRD420251045872.

A systematic review of 57 studies, chosen from 5,406 records and reported to PRISMA 2020. It maps how many studies tested each factor, in which direction, and how often the result was significant. The PEARL framework sorts 48 factors into 12 sub-domains and five domains, with 350 factor-study pairs.

| Domain | Pairs with p < 0.05 | Share |
|---|---|---|
| Emotional | 21 of 28 | 75% |
| Autonomy | 25 of 37 | 68% |
| Relationships | 24 of 45 | 53% |
| Lifestyle | 36 of 70 | 51% |
| Physiology | 56 of 170 | 33% |

- The domains with the fewest pairs have the highest share of significant results. This may reflect selective reporting and low statistical power.
- Sex was tested in 33 studies but reached p < 0.05 in only five, with no consistent direction.
- Effect sizes were not extracted, so the map shows where the evidence is, not how strong each effect is.

## Current work

- **From raw hologram to dry mass.** A new paper about one small neural network that goes straight from a raw hologram to the dry mass of each cancer cell. I want to know where dry-mass information is lost on the way, and if training that protects the integrated phase can reduce the loss. The results are not final.
- **Reliability-aware prioritisation of type 1 diabetes patients.** With Prof. [Alejandro Mac Cawley](https://sites.google.com/ing.puc.cl/amaccawley/inicio): prioritising patients for appointments by clinical need rather than waiting time, using the public MetaboNet dataset. Ongoing, no results yet.

## Live lab

The [live lab](https://uikram.github.io/portfolio/#lab) on the website has five things to try: trace a cell and compare your dry mass with the network’s, uncover the phase behind a real hologram, switch the new loss on and off, add delay to a control loop, and sort the 350 results of the review.

## Experience

| Dates | Position | Work |
|---|---|---|
| Aug 2025 – Present | Graduate Researcher, IIVS Laboratory, DGIST | Segmentation and hologram reconstruction for quantitative phase imaging; accuracy and latency of vision-language models inside control loops |
| Aug 2025 – Present | International collaboration, PUC Chile and University of Limerick | Led the systematic review in [4]; ongoing work on patient prioritisation |
| Jul 2025 – Sep 2025 | AI and ML Scientist, NASTP, Rawalpindi | YOLO detection and region-of-interest segmentation for defence surveillance; on-device inference on RK3588 boards; an LLM-based system for scoring applicants |
| Jul 2023 – Mar 2025 | AI Research Engineer, Deep Chain Solutions, Islamabad | CNN, LSTM and autoencoder models for time-series forecasting; fault and defect detection on injection-moulding machines; Bluetooth trilateration |

## Education and honours

- **MS in Artificial Intelligence**, DGIST, Aug 2025 – Aug 2027 (expected). GPA 3.90 / 4.30. Coursework: Optical Signal Processing (A+), Biomedical Programming (A+), Convex Optimization (A0), Deep Learning Lab (A0), Vision/Image Processing (A0).
- **Bachelor of Electrical Engineering**, NUST, Pakistan, Sep 2019 – Jun 2023. CGPA 3.27 / 4.00. Thesis (A): [early detection of Alzheimer’s disease on edge devices](https://github.com/uikram/Early-Detection-of-Alzheimer-s-Disease), advised by Dr [Ahsan Shahzad](https://ceme.nust.edu.pk/faculty/ahsan-shahzad/).
- DGIST Government Scholarship, Aug 2025 – Present
- Certificate of Excellence, IoT Research and Development, Deep Chain Solutions, 2024
- Certificate of Appreciation, Artificial Intelligence Department, Deep Chain Solutions, 2023

## Methods and tools

- **Deep learning:** CNNs, LSTMs, autoencoders, vision transformers; LoRA and PEFT; PyTorch, Hugging Face, TensorFlow
- **Computer vision:** segmentation (SAM-family, U-Net), detection (YOLO), Grad-CAM, LIME
- **Multimodal AI:** CLIP and generative vision-language models; zero-shot, few-shot and linear-probe evaluation
- **Scientific imaging:** quantitative phase imaging, off-axis and in-line hologram reconstruction, dry-mass measurement
- **Evaluation:** multi-seed paired tests, permutation and bootstrap tests, Bland–Altman, Padé and Routh–Hurwitz stability, PRISMA 2020
- **Deployment:** ONNX Runtime, FP16/FP32, latency and energy profiling, RK3588, Jetson Nano, Docker, Git
- **Programming:** Python, C++, CUDA, MATLAB, SQL, LaTeX
- **Languages:** English (IELTS Academic 7.5, CEFR C1), Urdu (native)

## About this repository

This is the source of my website. It is a static page with no build step, so opening `index.html` in a browser is enough to run it.

```text
.
├── index.html                # The website: text, styles, figure animations and live lab
├── img/                      # Figures, cell images and portrait
├── js/                       # GSAP and ScrollTrigger
├── fonts/                    # STIX Two Text and its licence
├── assets/
│   ├── Usama_Ikram_CV.pdf    # Curriculum Vitae (PDF)
│   ├── favicon.svg           # Browser tab icon
│   ├── favicon-32.png        # Tab icon for browsers without SVG support
│   └── apple-touch-icon.png  # Icon for phone home screens
├── .nojekyll                 # Serve static files directly on GitHub Pages
└── README.md
```
