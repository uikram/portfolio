/* Single source of truth for all design options. Update here once; every design reads it. */
window.SITE = {
  name: "Usama Ikram",
  role: "MS Candidate in Artificial Intelligence",
  affiliation: "Intelligent Imaging and Vision Systems Laboratory, DGIST, Republic of Korea",
  photo: "assets/profile.jpg",
  cv: "assets/Usama_Ikram_CV.pdf",
  links: {
    email: "usamaikram@dgist.ac.kr",
    github: "https://github.com/uikram",
    linkedin: "https://www.linkedin.com/in/usamaikram/"
  },
  focus: "I build imaging and vision-language models and test them against what they are used for, from a cell’s dry mass to an answer’s grounding in visual evidence. My goal is multimodal AI that is grounded, measurable and deployable in healthcare and the life sciences.",
  bio: "I am a graduate researcher in the Intelligent Imaging and Vision Systems Laboratory at DGIST, advised by Prof. Inkyu Moon. My work adapts large pretrained models to new domains and then checks what they keep, what they lose, and whether they hold up where they are used: SAM-family segmentation models on quantitative phase images of cells, a network that recovers phase and cell masks directly from raw holograms, and CLIP and a generative vision-language model tested against the timing limit of a real-time control loop. With collaborators in Chile and Ireland, I also led a systematic review on paediatric type 1 diabetes. Before my MS, I spent almost two years in industry building computer vision, time-series and embedded AI systems.",
  seeking: "I am looking for a funded PhD position starting in Fall 2027 in multimodal AI, vision-language models and computer vision for healthcare and biomedical imaging. I am also open to research collaborations.",
  topics: ["Vision-language models", "Quantitative phase imaging", "Trustworthy evaluation", "Healthcare AI"],
  thread: [
    { k: "Rare classes", t: "The model with the best per-cell phase accuracy stopped predicting two or three of four cell classes in two of three seeds.", ref: "" },
    { k: "Measurement, not overlap", t: "Moving every boundary out by one pixel changed dry mass by 4.8% while Dice stayed at 0.974.", ref: "" },
    { k: "Timing and evidence", t: "A fluent generative VLM scored 51.25% under linear probing against 85.95% for CLIP, and ran 11.7× over the loop’s 37.77 ms bound.", ref: "" }
  ],
  papers: [
    {
      id: "M2", status: "Published", statusClass: "published", venue: "Applied Physics B: Lasers and Optics 133, 10", year: "2027",
      doi: "https://doi.org/10.1007/s00340-026-08762-6",
      topic: "imaging",
      title: "Physics-Aware Lightweight Segmentation for Quantitative Holographic Cell Analysis with Optical Mass Preservation",
      authors: ["Usama Ikram", "Youhyun Kim", "Inkyu Moon"],
      code: "https://github.com/uikram/Physics-Aware-Lightweight-Segmentation-for-Quantitative-Holographic-Cell-Analysis-with-Optical-Mass-",
      tldr: "Treats each predicted cell boundary as the region over which phase is integrated into dry mass, and adds a cell-level integrated-phase loss (cIPP) to Dice for LoRA-adapted EdgeSAM, MobileSAM and MobileNet-UNet.",
      metrics: [
        { v: "12 / 12", l: "paired runs per architecture improved by cIPP (Holm-adjusted p = 0.0029), with no significant change in mean Dice" },
        { v: "59.9% → 77.5%", l: "EdgeSAM cells within 5% of reference integrated phase, Dice only → Dice + cIPP" },
        { v: "90.9%", l: "MobileSAM (r = 32) cells within 5%, all four classes kept in every seed" }
      ],
      chart: { title: "EdgeSAM: cells within 5% of reference integrated phase", unit: "%", max: 100,
        bars: [ ["Dice only", 59.9], ["+ PMC + BGA", 59.9], ["Full, global IPP", 67.8], ["+ cIPP (proposed)", 77.5, true] ] },
      figs: [
        { src: "assets/m2_fig1_framework.png", cap: "Framework: background-referenced phase, LoRA-adapted encoder, Dice + cIPP objective, per-cell readouts." },
        { src: "assets/m2_fig3_objective_comparison.png", cap: "Seven loss configurations: share of cells within 5%, matched-cell and global error." },
        { src: "assets/m2_fig7_dry_mass_agreement.png", cap: "Single-cell dry mass against the reference, with Bland–Altman plots." },
        { src: "assets/m2_fig8_storage_time.png", cap: "47-day storage: per-day area and dry mass, annotation against predictions." }
      ],
      notes: [
        "Across 315 runs (three architectures, four LoRA ranks and full fine-tuning, seven losses, three seeds) on 248 phase maps; results on 66 test images and 2,563 scored cells.",
        "The gain differed by model: a median of 16.4 points for EdgeSAM, 25.5 for MobileNet-UNet and 1.5 for MobileSAM, where it was not significant with cells as the unit of analysis.",
        "MobileNet-UNet had the best per-cell phase accuracy (93.4% within 5%) but lost two or three of four classes in two of three seeds, so delineation and classification have to be checked separately.",
        "Over 47 days of storage, predicted dry mass carried a storage-dependent bias that could be mistaken for biological change.",
        "All data come from one sample series of three donors, so the results still need independent confirmation. Figures from the open-access article (CC BY-NC-ND 4.0)."
      ]
    },
    {
      id: "M1", status: "Under review", statusClass: "review", venue: "Optics and Lasers in Engineering", year: "",
      topic: "imaging",
      title: "Joint Phase Reconstruction and Cell Segmentation from Raw Holograms for Per-Cell Dry-Mass Measurement",
      authors: ["Usama Ikram", "Youhyun Kim", "Inkyu Moon"],
      code: "https://github.com/uikram/End-to-End-Lightweight-Holographic-Reconstruction-and-Quantitative-Cell-Analysis",
      tldr: "One 9.6M-parameter network with two decoders maps a raw off-axis or in-line hologram to a quantitative phase map and a cell mask in 8.39 ms, followed by a fixed per-cell dry-mass measurement chain.",
      metrics: [
        { v: "22.0% → 17.4%", l: "matched-cell dry-mass error (off-axis), classical pipeline → learned network, at similar Dice" },
        { v: "4.8%", l: "dry-mass change from a one-pixel boundary shift while Dice stays at 0.974" },
        { v: "r = 0.867", l: "in-line phase recovery, where the tested classical reconstruction reached r = −0.21" }
      ],
      chart: { title: "Matched-cell dry-mass error (lower is better)", unit: "%", max: 25, dec: 1,
        bars: [ ["Classical pipeline", 22.0], ["Learned network", 17.4, true] ] },
      figs: [
        { src: "assets/m1_fig1_pipeline_overview.png", cap: "Dual-decoder architecture: one pass from raw hologram to phase and cell mask." },
        { src: "assets/m1_fig3_phase_predictions.png", cap: "Off-axis and in-line phase recovery on three cancer cell lines." },
        { src: "assets/m1_fig7_boundary_sensitivity.png", cap: "Boundary audit: one pixel changes dry mass by 4.8% at Dice 0.974." }
      ],
      notes: [
        "800 fields of three human cancer cell lines under control and four drugs, each with paired off-axis and in-line holograms.",
        "Reported as negative results: two measurement-aware losses increased dry-mass error beyond seed variation.",
        "Detection recall is the main limitation: 0.912 for interior cells, 0.212 at the field boundary."
      ]
    },
    {
      id: "M3", status: "Under review", statusClass: "review", venue: "IEEE Transactions on Human-Machine Systems", year: "",
      topic: "vlm",
      title: "Delay-Aware Deployability of Multimodal Foundation Models for Real-Time Human-Robot Interaction",
      authors: ["Usama Ikram", "Youhyun Kim", "Inkyu Moon"],
      code: "https://github.com/uikram/Delay_Aware_Deployability_Proof",
      tldr: "Treats a foundation model’s inference latency as a delay inside a control loop, derives the stability bound with a Padé approximation and the Routh–Hurwitz criterion, and compares CLIP, LoRA-CLIP and a generative prefix-LM on latency and representation quality.",
      metrics: [
        { v: "37.77 ms", l: "closed-loop stability bound (18.76 ms under ±50% parameter variation)" },
        { v: "17.92 vs 442 ms", l: "worst-case latency: merged LoRA-CLIP vs generative prefix-LM" },
        { v: "51.25% vs 85.95%", l: "linear-probe accuracy across five datasets: generative VLM vs CLIP" }
      ],
      chart: { title: "Worst-case latency against the 37.77 ms stability bound", unit: " ms", max: 460, bound: 37.77, log: true,
        bars: [ ["Merged LoRA-CLIP", 17.92, true], ["Unmerged LoRA-CLIP", 27.01], ["Frozen Prefix-LM", 442.02] ] },
      figs: [
        { src: "assets/m3_fig1_delay_framework.png", cap: "How inference latency enters the loop as a delay, and the stability bound." },
        { src: "assets/m3_fig2_step_response.png", cap: "Step response: bounded for 10–30 ms delays, unbounded from 40 ms." },
        { src: "assets/m3_fig3_degradation_curves.png", cap: "Zero-shot accuracy moves while linear-probe accuracy holds." }
      ],
      notes: [
        "LoRA trained 0.65% of CLIP’s parameters; linear-probe accuracy held (85.69% vs 85.95%) while zero-shot rose 6.05 points on EuroSAT and fell 4.37 points on average on four object-centric datasets.",
        "The generative model’s visual encoder took 8.25 ms; autoregressive decoding caused most of its 442 ms.",
        "Stability was checked in software-in-the-loop simulation, not on a physical robot."
      ]
    },
    {
      id: "M4", status: "Under revision", statusClass: "revision", venue: "Pediatric Diabetes", year: "",
      topic: "health",
      title: "Determinants of Glycemic Outcomes in Children and Adolescents with Type 1 Diabetes: A Systematic Review and Evidence Map",
      authors: ["Usama Ikram†", "Abey Jose", "Francisca C. Eyzaguirre", "Alejandro Mac Cawley"],
      code: null,
      tldr: "A PROSPERO-registered systematic review (CRD420251045872) with co-authors at the University of Limerick and Pontificia Universidad Católica de Chile that maps how many studies tested each determinant, in which direction, and how often the result was significant, organised into the PEARL framework. † corresponding author.",
      metrics: [
        { v: "5,406 → 57", l: "records identified to studies included" },
        { v: "48 / 350", l: "determinants and factor–study pairs in the five-domain PEARL framework" },
        { v: "33% vs 75%", l: "pairs reaching p < 0.05: physiology (56/170) vs emotional wellbeing (21/28)" }
      ],
      chart: { title: "Share of factor–study pairs reaching p < 0.05, by domain", unit: "%", max: 100,
        bars: [ ["Emotional (21/28)", 75], ["Autonomy (25/37)", 68], ["Relationships (24/45)", 53], ["Lifestyle (36/70)", 51], ["Physiology (56/170)", 33, true] ] },
      figs: [ 
        { src: "assets/m4_fig2_pearl_framework.png", cap: "The PEARL framework: 48 determinants in 12 sub-domains and five domains, with the number of studies testing each." },
        { src: "assets/m4_fig3_evidence_distribution.jpg", cap: "Share of factors against share of evidence, and the highest significance threshold reached, by domain." },
        { src: "assets/m4_fig4_evidence_map.jpg", cap: "Evidence map of the 48 factors: studies reporting better or poorer glycemic control, by significance threshold." } ],
      notes: [
        "Two reviewers screened independently at every stage; quality appraised with MMAT; reported to PRISMA 2020.",
        "The smaller the literature, the larger its share of significant results. This may reflect selective reporting and statistical power, not how much a determinant matters.",
        "Duration of diabetes was tested in 26 studies: nine linked it to poorer control at p < 0.05 and none to better. Sex was tested in 33 and reached p < 0.05 in only five.",
        "Direction and p-value tier were recorded, but not effect size, so the map shows where evidence sits, not how large each effect is."
      ]
    }
  ],
  ongoing: [
    { t: "Reliability-aware prioritisation of type 1 diabetes patients", d: "With Prof. Alejandro Mac Cawley: prioritising patients for appointments by clinical need rather than waiting time, using the public MetaboNet dataset, with a planned second stage on allocating patients to hospitals and doctors. Ongoing; no results yet." }
  ],
  experience: [
    { when: "Aug 2025 – Present", what: "Graduate Researcher", where: "IIVS Laboratory, DGIST, Daegu", pts: [
      "Physics-aware segmentation and learned hologram reconstruction for quantitative phase imaging.",
      "Representation and latency evaluation of vision-language models inside real-time control loops." ] },
    { when: "Aug 2025 – Present", what: "International collaboration", where: "PUC Chile and University of Limerick", pts: [
      "Led a PROSPERO-registered review of 57 studies on glycaemic outcomes in paediatric type 1 diabetes.",
      "Ongoing work on reliability-aware patient prioritisation." ] },
    { when: "Jul 2025 – Sep 2025", what: "AI and ML Scientist", where: "NASTP, Rawalpindi", pts: [
      "Built end-to-end vision pipelines with YOLO detection and region-of-interest segmentation for defence surveillance.",
      "Ran on-device inference on RK3588 embedded boards for low-power smart-camera prototypes.",
      "Built an LLM-based system that scores applicants, generates CV-specific quizzes and flags inconsistencies.",
      "Benchmarked autoencoders and neural compression for secure representation learning on multimodal data." ] },
    { when: "Jul 2023 – Mar 2025", what: "AI Research Engineer", where: "Deep Chain Solutions, Islamabad", pts: [
      "Built CNN, LSTM and autoencoder models for time-series forecasting and Industry 4.0 applications.",
      "Classified faulty injection-moulding machines from vibration data, enabling maintenance before failure.",
      "Built an autoencoder that flags defective injection-moulded parts by reconstruction error on sensor data.",
      "Identified production phases of tool-making machines from sensor time series.",
      "Located factory machines by Bluetooth trilateration, calibrated through on-ground signal-strength experiments.",
      "Diagnosed and fixed data loss between field sensors and collectors, so models trained on the true signal.",
      "Supervised sensor installation visits and presented quality and scrap-reduction reports to clients." ] }
  ],
  education: [
    { when: "Aug 2025 – Aug 2027 (expected)", what: "MS in Artificial Intelligence", where: "DGIST, Republic of Korea", d: "Advisor: Prof. Inkyu Moon · GPA 3.86 / 4.30 · Optical Signal Processing (A+), Biomedical Programming (A+), Convex Optimization (A0)" },
    { when: "Sep 2019 – Jun 2023", what: "Bachelor of Electrical Engineering", where: "NUST, Pakistan", d: "CGPA 3.27 / 4.00 · Thesis (A): early detection of Alzheimer’s disease on edge devices, advised by Dr Ahsan Shahzad", code: "https://github.com/uikram/Early-Detection-of-Alzheimer-s-Disease" }
  ],
  honours: [
    { t: "DGIST Government Scholarship", d: "DGIST", when: "Aug 2025 – Present" },
    { t: "Certificate of Excellence", d: "IoT Research and Development, Deep Chain Solutions", when: "2024" },
    { t: "Certificate of Appreciation", d: "Artificial Intelligence Department, Deep Chain Solutions", when: "2023" }
  ],
  skills: [
    ["Deep learning", "CNNs, LSTMs, autoencoders, vision transformers; LoRA and PEFT; PyTorch, Hugging Face, TensorFlow"],
    ["Computer vision", "Segmentation (SAM-family, U-Net), detection (YOLO), Grad-CAM, LIME"],
    ["Multimodal AI", "CLIP and generative VLMs; zero-shot, few-shot and linear-probe evaluation"],
    ["Scientific imaging", "Quantitative phase imaging, off-axis and in-line hologram reconstruction, dry-mass measurement"],
    ["Evaluation", "Multi-seed paired tests, permutation and bootstrap, Bland–Altman, Padé / Routh–Hurwitz stability, PRISMA 2020"],
    ["Deployment", "ONNX Runtime, FP16/FP32, latency and energy profiling, RK3588, Jetson Nano"]
  ],
  updated: "December 2026",
  statusLine: "One published in Applied Physics B; three under review or revision."
};
