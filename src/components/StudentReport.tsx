import React, { useState } from 'react';
import { Printer, Copy, Check } from 'lucide-react';

interface StudentReportProps {
  schoolName: string;
}

const REPORT_SECTIONS = {
  title:
    'Slaughter Bot: An AI-Powered Digital Twin, Multimodal Intelligence and Smart Resource-Planning Research Prototype',
  rationale:
    'Small and medium-scale meat processing units often depend on repetitive manual handling, surface-only visual checks, and paper-based records. Manual inspection can miss subtle subsurface tissue differences or gradual blade surface wear, while human fatigue increases the likelihood of inconsistent processing and delayed fault identification. Slaughter Bot explores how accessible artificial intelligence, multimodal sensing concepts, 3D digital twin visualization, and automated post-cut inspection logic can be integrated into one educational prototype to study safer, more consistent, and better-documented workflows. The current version is strictly a software-based simulation created for scientific investigation and learning; it does not use real meat samples, real sensors, or operational cutting machinery.',
  principles: [
    'Physics: Electromagnetic effect of electric current, working principle of 12V DC motors, Fleming’s left-hand rule, rotational motion and torque (τ = Fd, P = τω), electrical power (P = VI), reflection of light, sound waves, ultrasonic waves, and time-of-flight distance estimation (d = vt/2).',
    'Mathematics: Percentages, probability, statistical summaries, RGB image matrices, pixel-level mask mapping, measurement uncertainty, and comparative evaluation metrics.',
    'Computer Science & AI: From-scratch Convolutional Neural Networks (ConvNeXtMini for texture classification & MobileNetV3 baseline), Encoder–Decoder segmentation with Squeeze-and-Excitation attention (ScratchUNetSE_v5), differential blade anomaly inspection (SiameseBladeDiff + offline edge/oxide CV), Residual CNNs for ultrasound-like grayscale B-mode images, 12-feature acoustic FFT extraction with calibrated MLP + Decision-Stump Ensemble, multimodal feature fusion with availability flags, 3D voxel modelling (24 × 24 × 18 = 10,368 voxels), and multi-agent Reinforcement Learning (IPPO and MAPPO).',
  ],
  materialsExhibit: [
    'Software & Development Tools: Free Google Colab T4 notebook (Slaughterbot_v5_Scratch_Colab.ipynb), pure-TypeScript Node.js from-scratch trainer, interactive React + Three.js + WebGL digital twin, ONNX Runtime Web (WASM) with IndexedDB persistence, WebSerial USB gateway, and Tailwind CSS dashboard interface.',
    'Simulated Synthetic Dataset (SYNTHETIC_ONLY): 1,200 computer-generated sample records (Modes A–H) with mass-closure error 4.44e-16, containing synthetic RGB images, 6-class pixel segmentation masks, grayscale B-mode ultrasound-like images, and 16 kHz tap resonance waveforms.',
    'Proposed Future Physical Prototype Hardware (not connected in current software version): Stainless steel/aluminium supporting frame, two independent conveyor belt assemblies, four 12V DC geared motors with dual motor drivers, Raspberry Pi 4 Model B controller, overhead RGB camera and blade inspection camera, ultrasound and acoustic demonstration modules, corrosion sensor module, transparent acrylic safety enclosure, emergency stop switch, and status indicator lights.',
  ],
  materialsTools: [
    'Laptop or desktop computer with a modern web browser (supporting WebGL) to run the interactive 3D digital twin and dashboard.',
    'Display screen or projector and optional printer (light mode supported) for exhibition demonstrations and batch report printouts.',
    'For future physical testing only: regulated 12V DC power supply, digital multimeter, calibrated weighing scale, diffused LED lighting ring, and harmless synthetic foam/silicone test blocks.',
  ],
  hypothesis:
    'If computer vision, simulated multimodal sensing (acoustic and ultrasound-like cues), and cycle-by-cycle visual blade comparison are combined inside an interactive digital twin, then sample representation and early simulated fault flagging will be more consistent and transparent than relying on surface RGB checks or occasional periodic inspection alone.',
  variables: [
    'Independent Variables: Active input modality configuration (RGB-only vs multimodal with availability indicators), simulated blade condition (healthy, minor chip, major chip, rust, camera/sensor failure, glare/uncertain), reinforcement-learning method (IPPO vs MAPPO), and voxel depth slice index (Z = 1 to 18).',
    'Dependent Variables: Illustrative model confidence/comparison outputs within the synthetic dataset, simulated blade anomaly alerts and halt decisions, voxel cross-section layer visibility, and simulated RL reward balance across service, waste, cost, and unmet demand.',
    'Controlled Variables: Synthetic sample dimensions, baseline undamaged blade reference image, virtual lighting geometry, fixed 14-step queue environment rules, and identical comparison thresholds during each demonstration run.',
  ],
  safety: [
    'The exhibit operates entirely as a safe software simulation using non-graphic synthetic models (including a 3D voxel block representation) with no sharp blades, real biological material, or live high-voltage hardware.',
    'If adapted into a physical school prototype in the future, only low-voltage 12V DC drives, an enclosed transparent polycarbonate guard, an accessible hardware Emergency Stop switch, and harmless foam/clay test pieces should be used.',
    'Visual inspection alone cannot guarantee detection of every mechanical defect; real industrial equipment always requires independent hardware safety interlocks and certified inspection systems.',
  ],
  procedureSteps: [
    'Initialize the project by opening the Python notebook or the interactive SLAUGHTER BOT web dashboard in a browser.',
    'Generate 1,200 synthetic sample records (Modes A–H) consisting of RGB images, 6-class segmentation masks, grayscale ultrasound-like B-mode images, and 16 kHz acoustic waveforms with zero pretrained weights.',
    'Prepare each modality by splitting video frames into R/G/B pixel matrices, extracting 12 FFT features from the acoustic waveform, and recording modality availability indicators.',
    'In Vision Models, inspect both Meat Tissue Cuts (offline multi-feature CV, online AI, or ScratchUNetSE_v5 ONNX) and Blade Edge Inspection (offline edge-nick/rust/glare CV or SiameseBladeDiff ONNX).',
    'Process the 12 acoustic FFT features through the live calibrated v5 MLP (T=2.5) + Decision-Stump Ensemble (67.2% stumps → 70.6% MLP → 73.9% ensemble held-out on synthetic test split).',
    'Combine both learned representations in the Multimodal Fusion stage alongside four availability states (both active, acoustic only, ultrasound only, or neither active). Note that this pipeline runs independently of the planning agents.',
    'Build and render the 3D digital twin: inspect the dual-conveyor machine model, run the 10-stage automated or manual workflow, and explore internal synthetic layers (Lean, Fat, and Fascia across a 24 × 24 × 18 = 10,368 voxel concept).',
    'Simulate post-cut blade health monitoring by toggling scenarios (healthy, minor/major chipping, rust, camera failure, sensor failure, uncertain glare, and emergency stop) and verifying that abnormal states halt the virtual line, log the event, and require manual confirmation before restart.',
    'Run the simulated planning agents—Planner Agent (queue/service) and Budget Agent (cooling/staff allocation)—inside the 14-step environment and compare IPPO (independent learning) against MAPPO (centralized training, decentralized execution) using the reward factors: service, waste, cost, and unmet demand.',
    'Review all outputs, graphs, maintenance logs, and editable experiment observation tables in the dashboard, and export CSV records or print the light-mode report.',
  ],
  analysisAndResults:
    'The interactive simulation demonstrates how multimodal availability tracking prevents silent failures when an input channel drops out, how per-cycle image comparison isolates simulated blade faults earlier than periodic checks, and how a 3D digital twin helps students inspect machine states safely before building physical hardware. All numerical charts, scores, and agent rewards displayed in the application are strictly illustrative simulation results pending physical experimental validation.',
  conclusions:
    'Slaughter Bot successfully integrates synthetic multimodal AI pipelines, 3D digital twin visualization, blade health fault simulation, and multi-agent reinforcement-learning concepts into one cohesive educational platform. It illustrates affordable, human-supervised automation ideas aligned with UN SDGs 3, 8, 9, and 12. Real-world deployment would require legally governed real datasets, calibrated physical sensors, Raspberry Pi / NVIDIA Jetson integration, hardware safety interlocks, and independent experimental validation.',
  references: [
    'Howard, A., et al. (2019). Searching for MobileNetV3. Proceedings of the IEEE/CVF International Conference on Computer Vision (ICCV).',
    'Ronneberger, O., Fischer, P., & Brox, T. (2015). U-Net: Convolutional Networks for Biomedical Image Segmentation. MICCAI.',
    'He, K., et al. (2016). Deep Residual Learning for Image Recognition. Proceedings of the IEEE Conference on Computer Vision and Pattern Recognition (CVPR).',
    'Schulman, J., et al. (2017). Proximal Policy Optimization Algorithms (PPO). arXiv:1707.06347.',
    'Yu, C., et al. (2022). The Surprising Effectiveness of PPO in Cooperative Multi-Agent Games (MAPPO). Advances in Neural Information Processing Systems (NeurIPS).',
    'United Nations Sustainable Development Goals (SDGs 3, 8, 9, and 12). https://sdgs.un.org/goals',
    'Three.js & WebGL Documentation. https://threejs.org/docs/',
    'Raspberry Pi 4 Model B Technical Documentation. https://www.raspberrypi.com/documentation/',
  ],
};

export const StudentReport: React.FC<StudentReportProps> = ({ schoolName }) => {
  const [studentName, setStudentName] = useState('');
  const [studentClass, setStudentClass] = useState('');
  const [category, setCategory] = useState<'basic' | 'novel' | 'investigation'>('novel');
  const [copied, setCopied] = useState(false);

  const handleCopyPlainText = () => {
    const catLabel =
      category === 'basic'
        ? '[✓] Application of basic principles of science and technology'
        : category === 'novel'
          ? '[✓] Novel solution/ indigenous design to a problem/ challenge'
          : '[✓] Investigation based study';

    const text = [
      'PROJECT REPORT FORMAT OF SCIENCE EXHIBITION',
      `School: ${schoolName}`,
      studentName ? `Student Name: ${studentName}` : '',
      studentClass ? `Class / Grade: ${studentClass}` : '',
      '',
      `I. Title:\n${REPORT_SECTIONS.title}`,
      '',
      `II. Nature of work:\n${catLabel}`,
      '',
      `III. Rationale:\n${REPORT_SECTIONS.rationale}`,
      '',
      `IV. Scientific Principle(s)/ Concepts:\n${REPORT_SECTIONS.principles.map((p) => `- ${p}`).join('\n')}`,
      '',
      `V. Materials Used:\nA. Exhibit Materials:\n${REPORT_SECTIONS.materialsExhibit.map((m) => `- ${m}`).join('\n')}\n\nB. Instruments / Tools:\n${REPORT_SECTIONS.materialsTools.map((m) => `- ${m}`).join('\n')}`,
      '',
      `VI. Procedure / Description:\n\nHypothesis:\n${REPORT_SECTIONS.hypothesis}\n\nVariables:\n${REPORT_SECTIONS.variables.map((v) => `- ${v}`).join('\n')}\n\nSafety Precautions:\n${REPORT_SECTIONS.safety.map((s) => `- ${s}`).join('\n')}\n\nStep-by-Step Procedure:\n${REPORT_SECTIONS.procedureSteps.map((s, i) => `${i + 1}. ${s}`).join('\n')}\n\nData Analysis & Results:\n${REPORT_SECTIONS.analysisAndResults}\n\nConclusions & Implications:\n${REPORT_SECTIONS.conclusions}`,
      '',
      `VII. References:\n${REPORT_SECTIONS.references.map((r, i) => `${i + 1}. ${r}`).join('\n')}`,
    ]
      .filter((line) => line !== undefined)
      .join('\n');

    navigator.clipboard?.writeText(text).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <section className="space-y-4">
      {/* Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0b1830]">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <input
            type="text"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="Student Name (optional)"
            className="rounded-lg border border-slate-300 bg-transparent px-3 py-1.5 text-slate-800 dark:border-slate-700 dark:text-slate-100"
          />
          <input
            type="text"
            value={studentClass}
            onChange={(e) => setStudentClass(e.target.value)}
            placeholder="Class / Section (optional)"
            className="w-40 rounded-lg border border-slate-300 bg-transparent px-3 py-1.5 text-slate-800 dark:border-slate-700 dark:text-slate-100"
          />
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyPlainText}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied Text' : 'Copy Report'}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-cyan-500 whitespace-nowrap"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / Save PDF
          </button>
        </div>
      </div>

      {/* Formal Printable Template Sheet */}
      <article className="print-surface mx-auto max-w-4xl space-y-6 rounded-xl border border-slate-300 bg-white p-7 text-slate-900 shadow-sm sm:p-10">
        <header className="border-b-2 border-slate-800 pb-4 text-center">
          <h2 className="font-display text-xl font-bold underline decoration-2 underline-offset-4">
            Project Report Format of Science Exhibition
          </h2>
          <p className="mt-1 text-xs font-medium text-slate-600">
            Brief about the work undertaken (~1,000 words) · {schoolName}
          </p>
          {(studentName || studentClass) && (
            <div className="mt-2 flex flex-wrap justify-center gap-4 text-xs font-semibold text-slate-800">
              {studentName && <span>Student: {studentName}</span>}
              {studentClass && <span>Class: {studentClass}</span>}
            </div>
          )}
        </header>

        {/* I. Title */}
        <div>
          <h3 className="text-sm font-bold text-slate-900">I. Title</h3>
          <p className="mt-1 text-sm font-semibold text-slate-800">{REPORT_SECTIONS.title}</p>
        </div>

        {/* II. Nature of Work */}
        <div>
          <h3 className="text-sm font-bold text-slate-900">II. Nature of work (Tick one of the 03 categories)</h3>
          <div className="mt-2 space-y-1.5 text-sm text-slate-800">
            {(
              [
                ['basic', 'Application of basic principles of science and technology'],
                ['novel', 'Novel solution / indigenous design to a problem / challenge'],
                ['investigation', 'Investigation based study'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="flex cursor-pointer items-center gap-2.5">
                <input
                  type="radio"
                  name="nature_of_work"
                  checked={category === key}
                  onChange={() => setCategory(key)}
                  className="h-4 w-4 accent-cyan-700"
                />
                <span className={category === key ? 'font-semibold' : ''}>{label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* III. Rationale */}
        <div>
          <h3 className="text-sm font-bold text-slate-900">III. Rationale</h3>
          <p className="mt-1 text-sm leading-relaxed text-slate-700">{REPORT_SECTIONS.rationale}</p>
        </div>

        {/* IV. Scientific Principle(s) / Concepts */}
        <div>
          <h3 className="text-sm font-bold text-slate-900">IV. Scientific Principle(s) / Concepts</h3>
          <ul className="mt-1.5 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700">
            {REPORT_SECTIONS.principles.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>

        {/* V. Materials Used */}
        <div>
          <h3 className="text-sm font-bold text-slate-900">V. Materials Used</h3>
          <div className="mt-1.5 space-y-3 text-sm leading-relaxed text-slate-700">
            <div>
              <div className="font-semibold text-slate-800">A. Materials used for developing the exhibit:</div>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                {REPORT_SECTIONS.materialsExhibit.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
            <div>
              <div className="font-semibold text-slate-800">B. Instruments / equipment / tools required for operating the exhibit:</div>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                {REPORT_SECTIONS.materialsTools.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* VI. Procedure / Description */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-900">VI. Procedure / Description</h3>

          <div className="text-sm leading-relaxed text-slate-700">
            <div className="font-semibold text-slate-800">Hypothesis</div>
            <p className="mt-1">{REPORT_SECTIONS.hypothesis}</p>
          </div>

          <div className="text-sm leading-relaxed text-slate-700">
            <div className="font-semibold text-slate-800">Variables / Parameters</div>
            <ul className="mt-1 list-disc space-y-1 pl-5">
              {REPORT_SECTIONS.variables.map((v) => (
                <li key={v}>{v}</li>
              ))}
            </ul>
          </div>

          <div className="text-sm leading-relaxed text-slate-700">
            <div className="font-semibold text-slate-800">Safety Precautions</div>
            <ul className="mt-1 list-disc space-y-1 pl-5">
              {REPORT_SECTIONS.safety.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>

          <div className="text-sm leading-relaxed text-slate-700">
            <div className="font-semibold text-slate-800">Sequential Step-by-Step Procedure</div>
            <ol className="mt-1 list-decimal space-y-1.5 pl-5">
              {REPORT_SECTIONS.procedureSteps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </div>

          <div className="text-sm leading-relaxed text-slate-700">
            <div className="font-semibold text-slate-800">Data Analysis &amp; Results</div>
            <p className="mt-1">{REPORT_SECTIONS.analysisAndResults}</p>
          </div>

          <div className="text-sm leading-relaxed text-slate-700">
            <div className="font-semibold text-slate-800">Conclusions &amp; Implications</div>
            <p className="mt-1">{REPORT_SECTIONS.conclusions}</p>
          </div>
        </div>

        {/* VII. References */}
        <div>
          <h3 className="text-sm font-bold text-slate-900">VII. References</h3>
          <ol className="mt-1.5 list-decimal space-y-1 pl-5 text-xs leading-relaxed text-slate-700">
            {REPORT_SECTIONS.references.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ol>
        </div>

        <footer className="border-t border-slate-300 pt-3 text-[11px] text-slate-500">
          Note: All data values and AI outputs described in the current version are illustrative software simulations; physical experimental validation is pending.
        </footer>
      </article>
    </section>
  );
};
