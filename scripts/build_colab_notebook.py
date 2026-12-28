#!/usr/bin/env python3
"""Generates Slaughterbot_v4_Colab.ipynb with multi-class 6-tissue TinyUNet,
upgraded MobileNetV3-Small, multimodal Acoustic+Ultrasound Gated Fusion,
PettingZoo IPPO/MAPPO RL, and one-click ONNX + JSON web exports.
"""
import json
from pathlib import Path

OUT_DIR = Path("public/downloads")
OUT_DIR.mkdir(parents=True, exist_ok=True)
OUT_PATH = OUT_DIR / "Slaughterbot_v4_Colab.ipynb"


def md(cell_id: str, text: str):
    return {
        "cell_type": "markdown",
        "metadata": {"id": cell_id},
        "source": [line + "\n" for line in text.strip("\n").splitlines()],
    }


def code(cell_id: str, src: str):
    lines = src.strip("\n").splitlines()
    return {
        "cell_type": "code",
        "metadata": {"id": cell_id},
        "execution_count": None,
        "outputs": [],
        "source": [line + "\n" for line in lines],
    }


cells = [
    md("v4-intro", """
# Slaughterbot 4.0 · CBSE Science Exhibition Edition
### Multi-Class Vision, Acoustic-Ultrasound Fusion, Multi-Agent RL & Direct Web/ONNX Export

**SYNTHETIC_ONLY** · Sheep and goat quality simulation for Indian micro, small, and medium enterprises (MSMEs).

Choose **Runtime → Run all** in a fresh Google Colab runtime (CPU works in ~90s; free T4 GPU takes ~25s).
No Google Drive mount or API key is required.

### What's upgraded over v3.1?
1. **6-Class `TinyUNetV4` Tissue Segmentation** (instead of binary fat-only!):
   - `0` Lean Muscle
   - `1` Intramuscular Marbling Fat
   - `2` Subcutaneous / Border Fat
   - `3` Cartilage
   - `4` Fascia / Connective Tissue
   - `5` Bone
2. **Domain-Randomized `MobileNetV3-Small`** with optional pretrained backbone toggle + lighting, blur, and glare augmentations so features behave more robustly.
3. **Physics-Inspired Multi-Tissue Acoustics & B-Mode Ultrasound** with bone acoustic shadowing, cartilage high-frequency harmonic shift, and missing-sensor gating flags.
4. **Live Browser Export Pack**: Exports `vision_classifier.onnx`, `vision_unet_v4.onnx`, `multimodal_fusion.onnx`, **`acoustic_model.json`**, **`rl_policies.json`** (exact trained `IPPO` & `MAPPO` float weight matrices for pure-browser execution!), **`exhibition_run.json` (`SB4-exhibit`)**, and `Slaughterbot_Complete_v4.zip`.

> **Scientific Honesty Notice:** All synthetic datasets and priors are modelling assumptions (`MODELLING_ASSUMPTION`). This notebook is an educational science-exhibition prototype and does **not** assess real food safety or control physical machinery.
"""),

    md("v4-s1", "## 01 / Set up Colab Runtime & Dependencies"),
    code("v4-c1", """
from pathlib import Path
import os, sys, subprocess

root = Path('/content/Slaughterbot_v4')
root.mkdir(parents=True, exist_ok=True)
os.chdir(root)
sys.path.insert(0, str(root))
os.environ['GRADIO_ANALYTICS_ENABLED'] = 'False'

def write(path, source):
    p = root / path
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(source, encoding='utf8')

write('requirements.txt', \"\"\"torch
torchvision
numpy
pandas
scipy
scikit-learn
scikit-image
pillow
matplotlib
pyyaml
psutil
pyarrow
gymnasium
pettingzoo
onnx
onnxscript
\"\"\")

subprocess.check_call([sys.executable, '-m', 'pip', 'install', '-q', '-r', 'requirements.txt'])
import torch
print('Runtime ready:', root, '| PyTorch:', torch.__version__, '| Device:', 'cuda' if torch.cuda.is_available() else 'cpu')
"""),

    md("v4-s2", """
## 02 / Experiment Controls & Configuration
Modes match the web app's live Dataset Generator verbatim:
- **A**: Baseline · **B**: Warm storage · **C**: Sheep only · **D**: Goat only
- **E**: Extended storage · **F**: High noise (3×) · **G**: Independent latent scores · **H**: Combined stress
"""),
    code("v4-c2", """
write('config/settings.yaml', r'''seed: 73
samples: 240
mode: A
noise: 1.0
missingness: 0.0
correlation: 0.8
use_pretrained_mobilenet: false
''')

write('config/model_config.yaml', r'''cpu: {size: 96, epochs: 8, batch: 16}
cuda: {size: 128, epochs: 16, batch: 32}
lr: 0.0025
''')

write('config/simulation_config.yaml', r'''steps: 14
updates: 30
episodes_per_update: 6
eval_seeds: 12
scenarios: [normal, heat_stress, demand_surge, budget_tight]
''')

write('common.py', r'''from pathlib import Path
import json, yaml, torch, numpy as np

ROOT = Path(__file__).resolve().parent
S = ROOT / 'data/synthetic'
R = ROOT / 'experiments/results'
O = ROOT / 'exports/web'
P = ROOT / 'reports'
for d in [S/'images', S/'masks', S/'ultrasound', S/'audio', R, O, P/'figures', ROOT/'data/processed', ROOT/'experiments/logs']:
    d.mkdir(exist_ok=True, parents=True)

def config(name):
    return yaml.safe_load((ROOT / f'config/{name}.yaml').read_text(encoding='utf8'))

cfg = config('settings')
sim = config('simulation_config')
mc = config('model_config')
device = 'cuda' if torch.cuda.is_available() else 'cpu'
hp = mc[device]
tiers = ['Tier_A_Tender', 'Tier_B_Standard', 'Tier_C_Tough_HighDrip']
tissue_classes = [
    'lean_muscle',
    'marbling_fat',
    'subcutaneous_fat',
    'cartilage',
    'fascia_connective',
    'bone',
]
tissue_colors = [
    [186, 46, 56],    # 0 Lean Muscle (deep crimson)
    [250, 212, 102],  # 1 Marbling Fat (warm gold)
    [244, 232, 188],  # 2 Subcutaneous Fat (cream yellow)
    [72, 168, 238],   # 3 Cartilage (cool sky blue)
    [214, 198, 224],  # 4 Fascia / Connective (pearlescent lilac-white)
    [248, 250, 252],  # 5 Bone (bright ivory white)
]
tag = 'SYNTHETIC_ONLY'

def save(path, obj):
    path.write_text(json.dumps(obj, indent=2, allow_nan=False, default=lambda v: v.tolist()), encoding='utf8')
''')

for pkg in ['models', 'models/synthetic', 'models/vision', 'models/multimodal', 'models/reinforcement_learning', 'integration', 'tests']:
    write(f'{pkg}/__init__.py', '\"\"\"Slaughterbot v4 educational simulation.\"\"\"\\n')
print('Configs and package structure created.')
"""),

    md("v4-s3", "## 03 / Multi-Tissue Digital Twin Generator (6 Tissue Classes + Physics Audio & B-Mode)"),
    code("v4-c3", """
write('models/synthetic/meat_generator.py', r'''\"\"\"All biological coefficients and thresholds are MODELLING_ASSUMPTION.\"\"\"
import numpy as np
import pandas as pd
from math import erf
from common import tiers, tag

def ndtr(x):
    return 0.5 * (1.0 + np.vectorize(erf)(x / np.sqrt(2.0)))

def copula(strength):
    c = np.array([
        [ 1.0,  0.10, -0.20,  0.45,  0.40],
        [ 0.10, 1.0,   0.00,  0.20, -0.50],
        [-0.20, 0.00,  1.0,  -0.65, -0.20],
        [ 0.45, 0.20, -0.65,  1.0,   0.30],
        [ 0.40,-0.50, -0.20,  0.30,  1.0 ],
    ])
    w, v = np.linalg.eigh(np.eye(5) + strength * (c - np.eye(5)))
    a = (v * np.maximum(w, 1e-8)) @ v.T
    d = np.sqrt(a.diagonal())
    return a / np.outer(d, d)

def generate(n=240, seed=73, mode='A', noise=1.0, missingness=0.0, correlation=0.8):
    if mode not in list('ABCDEFGH'):
        raise ValueError(f'Unknown mode: {mode}')
    r = np.random.default_rng(seed)
    goat = r.integers(2, size=n)
    if mode in 'CD':
        goat[:] = int(mode == 'D')

    z = r.multivariate_normal(np.zeros(5), copula(0.0 if mode == 'G' else correlation), n).T
    f, h, age, t, color = z
    err = lambda: r.normal(size=n) * noise * (3.0 if mode == 'F' else 1.0)

    fat = np.clip(2.0 + (18.0 - 7.0 * goat) * ndtr(f) + 0.45 * err(), 0.8, 26.0)
    marbling_share = np.clip(0.32 + 0.14 * ndtr(color) + 0.03 * err(), 0.15, 0.60)
    marbling_fat_pct = fat * marbling_share
    subcut_fat_pct = fat - marbling_fat_pct
    cartilage_pct = np.clip(3.2 + 0.9 * goat + 1.4 * ndtr(age) + 0.25 * err(), 1.2, 8.5)
    fascia_pct = np.clip(2.6 + 0.6 * ndtr(-t) + 0.20 * err(), 1.0, 6.0)
    bone_pct = np.clip(8.5 + 1.8 * goat + 1.2 * ndtr(age) + 0.30 * err(), 2.0, 16.0)

    ph = np.clip(5.7 + 0.05 * goat + 0.19 * h + 0.04 * err(), 4.9, 6.6)
    protein = np.clip(21.0 + goat - 0.12 * fat + 0.6 * err(), 16.0, 26.0)
    ash = np.clip(1.0 + 0.05 * err(), 0.6, 1.5)
    residual = r.uniform(0.2, 1.0, n)
    moisture = 100.0 - fat - protein - ash - residual

    temp = r.uniform(8, 16, n) if mode in 'BH' else r.uniform(0, 6, n)
    days = r.uniform(6, 12, n) if mode in 'EH' else r.uniform(0, 5, n)
    exposure = days * (1.0 + temp / 8.0)

    whc = np.clip(62.0 + 23.0 * abs(ph - 5.2) + err(), 40.0, 96.0)
    drip = np.clip((84.0 - whc) * 0.18 + 0.24 * exposure + 0.35 * err(), 0.1, 18.0)
    w = np.clip(40.0 + 4.0 * goat - 8.0 * t + 3.0 * age - 0.55 * fat + 0.7 * cartilage_pct - 0.9 * days + 0.4 * exposure + 1.5 * err(), 8.0, 95.0)
    hard = w * 1.4
    coh = np.clip(0.55 + 0.04 * err(), 0.2, 0.9)
    spring = np.clip(0.77 + 0.05 * err(), 0.3, 1.0)
    y = np.where((w > 44) | (drip > 4.8), 2, np.where(w < 33, 0, 1))

    df = pd.DataFrame(dict(
        id=np.arange(n),
        source=tag,
        species=np.where(goat, 'goat', 'sheep'),
        fat_pct=fat,
        marbling_fat_pct=marbling_fat_pct,
        subcut_fat_pct=subcut_fat_pct,
        cartilage_pct=cartilage_pct,
        fascia_pct=fascia_pct,
        bone_pct=bone_pct,
        protein_pct=protein,
        ash_pct=ash,
        residual_pct=residual,
        moisture_pct=moisture,
        pH=ph,
        age_latent=age,
        temp_C=temp,
        days=days,
        WHC=whc,
        WBSF=w,
        drip_loss=drip,
        conductivity=3.0 + 0.17 * exposure + 0.06 * temp,
        L=38.0 + color * 3.0 + fat * 0.52 - 4.0 * (ph - 5.7),
        a=21.0 - 1.7 * color - 0.2 * exposure,
        b=10.0 + 0.23 * fat + 0.5 * err(),
        hardness=hard,
        cohesiveness=coh,
        springiness=spring,
        chewiness=hard * coh * spring,
        perishability=np.clip(drip / 10.0 + temp / 35.0, 0.05, 1.0),
        target=y,
        tier=np.array(tiers)[y],
    ))

    miss_p = max(missingness, 0.3 if mode == 'H' else 0.0)
    for col in ['conductivity', 'age_latent', 'WHC']:
        df.loc[r.random(n) < miss_p, col] = np.nan
    return df
''')

write('models/synthetic/multimodal_generator.py', r'''import numpy as np
from scipy.ndimage import gaussian_filter
from skimage.color import lab2rgb

def texture_multiclass(row, seed, size=128):
    \"\"\"Generates RGB surface, 6-class label mask (0..5), and B-mode ultrasound.\"\"\"
    r = np.random.default_rng(seed)
    yy, xx = np.indices((size, size))
    nx = (xx - size * 0.5) / (size * 0.5)
    ny = (yy - size * 0.5) / (size * 0.5)

    def field(s):
        a = gaussian_filter(r.normal(size=(size, size)), s)
        return (a - a.mean()) / (a.std() + 1e-9)

    warp = field(max(4.0, size * 0.07))
    fibres = np.sin((xx + 0.36 * yy + 2.2 * warp) * 1.35)
    marble_field = field((2.8, 1.2)) + 0.45 * field(5.5)
    fascia_field = np.abs(field(5.0))
    rad = np.sqrt((nx * 1.02) ** 2 + (ny * 1.12) ** 2) + 0.07 * warp

    # Start with lean muscle (class 0)
    mask = np.zeros((size, size), dtype='uint8')

    # Class 1: Intramuscular marbling fat
    m_thr = np.quantile(marble_field, 1.0 - np.clip(row.marbling_fat_pct / 100.0, 0.01, 0.30))
    mask[marble_field > m_thr] = 1

    # Class 4: Thin pearlescent fascia / connective ribbons
    f_frac = np.clip(row.fascia_pct / 100.0, 0.015, 0.12)
    f_thr = np.quantile(fascia_field, f_frac)
    mask[fascia_field < f_thr] = 4

    # Class 2: Subcutaneous / outer rim fat cap
    rim_width = np.clip(row.subcut_fat_pct / 42.0, 0.05, 0.32)
    subcut = (rad > (0.98 - rim_width)) & (ny < 0.38 + 0.25 * warp)
    mask[subcut] = 2

    # Class 3: Translucent cartilage crescent plate
    cx, cy = r.uniform(-0.32, 0.32), r.uniform(-0.18, 0.34)
    crad = np.sqrt(((nx - cx) / 0.22) ** 2 + ((ny - cy) / 0.11) ** 2) + 0.06 * warp
    cart_mask = (crad < 0.85) & (crad > 0.38)
    mask[cart_mask] = 3

    # Class 5: Bone cross-section core
    bx, by = r.uniform(-0.26, 0.26), r.uniform(-0.26, 0.22)
    brad = np.sqrt(((nx - bx) / (0.14 + row.bone_pct * 0.006)) ** 2 + ((ny - by) / (0.14 + row.bone_pct * 0.005)) ** 2) + 0.05 * warp
    mask[brad < 0.82] = 5

    # Render CIE Lab -> RGB with distinct visual physics per tissue class
    l_ch = row.L + 3.2 * fibres + 3.0 * field(2.0) + 1.3 * field(0.6)
    a_ch = np.full_like(l_ch, row.a, dtype=float)
    b_ch = np.full_like(l_ch, row.b, dtype=float)
    lab = np.stack([l_ch, a_ch, b_ch], axis=-1)

    lab[mask == 1] = [83, 2, 16]      # Marbling fat: warm cream
    lab[mask == 2] = [88, 1, 18]      # Subcutaneous fat: bright pale yellow-cream
    lab[mask == 3] = [79, -5, -7]     # Cartilage: glossy bluish-white
    lab[mask == 4] = [76, 3, 2]       # Fascia: pearlescent silver-pink
    lab[mask == 5] = [92, 1, 7]       # Bone: ivory white

    # Surface moisture glare highlights scaled by drip loss
    lab[:, :, 0] += np.maximum(field(1.0) - 1.65, 0) * min(22.0, row.drip_loss * 3.8)
    rgb = (255.0 * np.clip(lab2rgb(np.clip(lab, [0, -128, -128], [100, 127, 127])), 0.0, 1.0)).astype('uint8')

    # B-mode ultrasound echo with bone acoustic shadowing
    echo_base = 0.22 + 0.30 * (mask == 1) + 0.36 * (mask == 2) + 0.44 * (mask == 3) + 0.56 * (mask == 5)
    fascia_line = 0.42 * np.exp(-((yy - size * 0.16 - 3 * np.sin(xx / 14)) / 2.2) ** 2)
    bone_shadow = np.ones_like(echo_base)
    bone_col = np.any(mask == 5, axis=0)
    for col in np.where(bone_col)[0]:
        first_y = np.argmax(mask[:, col] == 5)
        bone_shadow[first_y + 4:, col] = 0.22
    echo = (echo_base + fascia_line) * bone_shadow * r.rayleigh(size=(size, size)) * np.exp(-yy / (size * 1.35))
    us = (255.0 * np.clip(echo, 0.0, 1.0)).astype('uint8')
    return rgb, mask, us

def synthesize_3d_meat_volume(row, seed=0):
    r = np.random.default_rng(seed)
    a = gaussian_filter(r.normal(size=(24, 24, 18)), (0.8, 1.6, 1.0))
    v = np.where(a > np.quantile(a, 1.0 - row.fat_pct / 100.0), 1, 0).astype('uint8')
    v[:, :, 0] = 4  # fascia top sheet
    v[8:13, 8:13, 5:12] = 3  # cartilage zone
    v[10:12, 10:12, 2:14] = 5  # bone core
    echo = r.rayleigh(size=v.shape) * (0.20 + 0.14 * v) * np.exp(-np.arange(18) / 19.0)
    return v, echo

def signal(row, seed):
    t = np.arange(4800) / 16000.0
    f0 = 220.0 + 9.0 * row.WBSF + 14.0 * row.cartilage_pct
    decay = 11.0 + row.fat_pct * 0.85 - row.bone_pct * 0.25
    wave = np.exp(-t * max(decay, 4.0)) * (
        0.62 * np.sin(2 * np.pi * f0 * t)
        + 0.24 * np.sin(2 * np.pi * (f0 * 2.25) * t)
        + 0.14 * (row.bone_pct / 16.0) * np.sin(2 * np.pi * (f0 * 3.8) * t)
    )
    noise = np.random.default_rng(seed).normal(0, row.moisture_pct * 0.00025, len(t))
    return np.clip(wave + noise, -1.0, 1.0).astype('float32')

def features(a):
    a = np.asarray(a, dtype=float)
    p = np.abs(np.fft.rfft(a * np.hanning(len(a)))) ** 2
    freq = np.fft.rfftfreq(len(a), 1.0 / 16000.0)
    s = p.sum()
    return np.array([
        np.sqrt(np.mean(a * a)),
        (p @ freq) / (s + 1e-10),
        freq[min(len(freq) - 1, np.searchsorted(p.cumsum(), 0.85 * s))],
        np.mean(np.diff(np.signbit(a))),
        *[np.log(b.mean() + 1e-10) for b in np.array_split(p, 8)],
    ], dtype='float32')
''')

write('models/synthetic/validation.py', r'''from common import *
from .meat_generator import generate
from .multimodal_generator import texture_multiclass, features, signal, synthesize_3d_meat_volume
from PIL import Image
from scipy.io import wavfile
from sklearn.model_selection import train_test_split
from matplotlib.figure import Figure

def validate(d):
    closure_cols = ['fat_pct', 'protein_pct', 'ash_pct', 'residual_pct', 'moisture_pct']
    closure = float(np.abs(d[closure_cols].sum(axis=1) - 100.0).max())
    identity = float(np.abs(d.chewiness - d.hardness * d.cohesiveness * d.springiness).max())
    assert closure < 0.01 and identity < 0.01, (closure, identity)
    return dict(source=tag, max_closure_error=closure, max_TPA_error=identity)

def build():
    args = {k: v for k, v in cfg.items() if k not in ['samples', 'use_pretrained_mobilenet']}
    d = generate(cfg['samples'], **args)
    report = validate(d)
    arrays = [[], [], [], []]
    stats = []
    for row in d.itertuples():
        i = row.id
        seed = cfg['seed'] + i
        rgb, m, u = texture_multiclass(row, seed, size=128)
        a = signal(row, seed)
        wavfile.write(S / f'audio/{i}.wav', 16000, a)
        Image.fromarray(rgb).save(S / f'images/{i}.png')
        Image.fromarray(m).save(S / f'masks/{i}.png')
        Image.fromarray(u).save(S / f'ultrasound/{i}.png')
        for lst, item in zip(arrays, [rgb, m, u, features(a)]):
            lst.append(item)
        stats.append([u.mean(), u.mean() / (u.std() + 1e-9)])
    d[['echogenicity', 'speckle_snr']] = np.array(stats)
    d[['rms', 'centroid', 'rolloff', 'zcr'] + [f'band{k}' for k in range(8)]] = np.array(arrays[-1])
    base = S / 'synthetic_meat_multimodal'
    d.to_csv(base.with_suffix('.csv'), index=False)
    d.to_json(base.with_suffix('.json'), orient='records')
    d.to_parquet(base.with_suffix('.parquet'), index=False)
    data = {k: torch.from_numpy(np.stack(v)) for k, v in zip(['rgb', 'mask', 'us', 'ac'], arrays)}
    data['y'] = torch.tensor(d.target.values, dtype=torch.long)
    for name, ids in zip(['train', 'test'], train_test_split(d.id.values, test_size=0.25, random_state=cfg['seed'], stratify=d.target)):
        d.iloc[ids].to_csv(ROOT / f'data/processed/{name}_split.csv', index=False)
        data[name] = torch.LongTensor(ids)
    torch.save(data, S / 'synthetic_tensors.pt')
    save(P / 'synthetic_quality_report.json', dict(report, n=len(d), classes=tissue_classes, counts=d.tier.value_counts().to_dict()))
    fig = Figure(figsize=(10, 3.4), layout='constrained')
    ax = fig.subplots(1, 3)
    for (name, grp), col in zip(d.groupby('species'), ['#147a79', '#c15845']):
        ax[0].scatter(grp.fat_pct, grp.WBSF, s=12, label=name, color=col)
    ax[0].legend(); ax[0].set(xlabel='Total Fat (%)', ylabel='WBSF proxy')
    ax[1].imshow(arrays[0][0]); ax[1].set_title('Synthetic Cut · Sample 0')
    palette = np.array(tissue_colors, dtype='uint8')
    ax[2].imshow(palette[arrays[1][0]]); ax[2].set_title('6-Class Tissue Mask')
    fig.suptitle(f'{tag}  /  Slaughterbot 4.0 Multi-Tissue Twin')
    fig.savefig(P / 'figures/twin_analysis.png', dpi=140)
    return data, d
''')
print('Multi-tissue synthetic generator written.')
"""),

    md("v4-s4", "## 04 / Neural Architectures: MobileNetV3, 6-Class TinyUNetV4 & Multimodal Gated Fusion"),
    code("v4-c4", """
write('models/vision/classifier.py', r'''from torchvision.models import mobilenet_v3_small, MobileNet_V3_Small_Weights
from scipy.ndimage import laplace
import numpy as np

def classifier(pretrained=False):
    weights = MobileNet_V3_Small_Weights.DEFAULT if pretrained else None
    return mobilenet_v3_small(weights=weights, num_classes=3)

def quality(rgb):
    gray = np.asarray(rgb, dtype=float).mean(-1)
    return dict(
        mean_brightness=float(gray.mean()),
        edge_sharpness_proxy=float(laplace(gray).var()),
        valid_resolution=min(gray.shape) >= 64,
    )
''')

write('models/vision/segmentation.py', r'''import torch
from torch import nn

def conv_block(i, o):
    return nn.Sequential(
        nn.Conv2d(i, o, 3, padding=1),
        nn.BatchNorm2d(o),
        nn.ReLU(inplace=True),
        nn.Conv2d(o, o, 3, padding=1),
        nn.BatchNorm2d(o),
        nn.ReLU(inplace=True),
    )

class TinyUNetV4(nn.Module):
    \"\"\"6-class pixel segmentation: lean, marbling fat, subcut fat, cartilage, fascia, bone.\"\"\"
    def __init__(self, num_classes=6):
        super().__init__()
        self.enc1 = conv_block(3, 16)
        self.enc2 = nn.Sequential(nn.MaxPool2d(2), conv_block(16, 32))
        self.bot  = nn.Sequential(nn.MaxPool2d(2), conv_block(32, 64))
        self.up2  = nn.ConvTranspose2d(64, 32, 2, 2)
        self.dec2 = conv_block(64, 32)
        self.up1  = nn.ConvTranspose2d(32, 16, 2, 2)
        self.dec1 = conv_block(32, 16)
        self.head = nn.Conv2d(16, num_classes, 1)

    def forward(self, x):
        e1 = self.enc1(x)
        e2 = self.enc2(e1)
        b  = self.bot(e2)
        d2 = self.dec2(torch.cat([e2, self.up2(b)], 1))
        d1 = self.dec1(torch.cat([e1, self.up1(d2)], 1))
        return self.head(d1)
''')

write('models/multimodal/audio_model.py', r'''from torch import nn

class AcousticBranch(nn.Module):
    def __init__(self):
        super().__init__()
        self.fc1 = nn.Linear(12, 32)
        self.bn = nn.BatchNorm1d(32)
        self.relu = nn.ReLU()
        self.drop = nn.Dropout(0.15)
        self.head = nn.Linear(32, 3)

    def embed(self, x):
        return self.drop(self.relu(self.bn(self.fc1(x))))

    def forward(self, x):
        return self.head(self.embed(x))
''')

write('models/multimodal/ultrasound_model.py', r'''from torch import nn

class ResBlock(nn.Module):
    def __init__(self):
        super().__init__()
        self.net = nn.Sequential(
            nn.Conv2d(16, 16, 3, padding=1),
            nn.BatchNorm2d(16),
            nn.ReLU(),
            nn.Conv2d(16, 16, 3, padding=1),
        )
    def forward(self, x):
        return (x + self.net(x)).relu()

class UltrasoundBranch(nn.Module):
    def __init__(self):
        super().__init__()
        self.embed = nn.Sequential(
            nn.Conv2d(1, 16, 5, 2, 2),
            nn.BatchNorm2d(16),
            nn.ReLU(),
            ResBlock(),
            nn.AdaptiveAvgPool2d(1),
            nn.Flatten(),
            nn.Linear(16, 32),
        )
        self.head = nn.Linear(32, 3)

    def forward(self, x):
        return self.head(self.embed(x))
''')

write('models/multimodal/fusion.py', r'''import torch
from torch import nn
from .audio_model import AcousticBranch
from .ultrasound_model import UltrasoundBranch

class GatedMultimodalFusion(nn.Module):
    def __init__(self):
        super().__init__()
        self.ac = AcousticBranch()
        self.us = UltrasoundBranch()
        self.head = nn.Sequential(nn.Linear(66, 32), nn.ReLU(), nn.Linear(32, 3))

    def forward(self, a, u, flags):
        x, y = self.ac.embed(a), self.us.embed(u)
        fused = self.head(torch.cat([x * flags[:, :1], y * flags[:, 1:], flags], 1))
        return fused, self.ac.head(x), self.us.head(y)
''')
print('Vision, 6-class TinyUNetV4, Acoustic, Ultrasound, and Fusion models written.')
"""),

    md("v4-s5", "## 05 / Multi-Agent Reinforcement Learning (PettingZoo + IPPO & MAPPO)"),
    code("v4-c5", """
write('models/reinforcement_learning/environment.py', r'''from common import *
from gymnasium.spaces import Box, Discrete
from pettingzoo import ParallelEnv

class SlaughterbotMSMEEnv(ParallelEnv):
    metadata = {'name': 'msme_v4', 'render_modes': []}
    possible_agents = ['planner', 'budget']
    render_mode = None

    def __init__(self, profiles=(0.4,), scenario='normal'):
        self.profiles = np.array(profiles)
        self.scenario = scenario
        self.action_spaces = {i: Discrete(4) for i in self.possible_agents}
        self.observation_spaces = {i: Box(0.0, 1.0, (6,), dtype=np.float32) for i in self.possible_agents}
        self.state_space = Box(0.0, 1.0, (12,), dtype=np.float32)

    def action_space(self, agent): return self.action_spaces[agent]
    def observation_space(self, agent): return self.observation_spaces[agent]

    def draw(self):
        self.risk = float(self.rng.choice(self.profiles))
        self.temp = self.rng.uniform(24, 32) + 10 * (self.scenario == 'heat_stress')
        self.demand = int(self.rng.integers(5, 11)) + 5 * (self.scenario == 'demand_surge')

    def observe(self):
        q, d, t, h = self.queue / 60.0, self.demand / 16.0, self.temp / 45.0, self.i / sim['steps']
        return {
            'planner': np.clip(np.array([q, self.risk, d, self.b / 3.0, t, h], np.float32), 0.0, 1.0),
            'budget':  np.clip(np.array([self.cash / 1100.0, q, d, self.p / 3.0, t, h], np.float32), 0.0, 1.0),
        }

    def state(self):
        return np.concatenate(list(self.observe().values()))

    def reset(self, seed=None, options=None):
        self.rng = np.random.default_rng(seed)
        self.i = self.p = self.b = 0
        self.cash = 620.0 if self.scenario == 'budget_tight' else 1100.0
        self.queue = 12.0
        self.agents = self.possible_agents.copy()
        self.draw()
        return self.observe(), {k: {} for k in self.agents}

    def step(self, actions):
        if not self.agents:
            return {}, {}, {}, {}, {}
        self.p, self.b = int(actions['planner']), int(actions['budget'])
        cost = 24.0 + 16.0 * self.b + 6.0 * self.p
        served = min(self.queue, self.demand, 3 + 3 * self.p, 4 + 3 * self.b) if self.cash >= cost else 0.0
        if not served:
            cost = 0.0
        self.cash -= cost
        waste = (self.queue - served) * self.risk * (self.temp / 65.0) / (1.0 + (self.b if served else 0))
        self.queue = max(0.0, self.queue - served - waste + self.rng.integers(5, 12))
        reward = (served - 1.6 * waste - cost / 22.0 - 0.4 * (self.demand - served)) / 10.0
        self.i += 1
        self.draw()
        done = self.i >= sim['steps']
        keys = self.agents
        if done:
            self.agents = []
        return (
            self.observe(),
            dict.fromkeys(keys, reward),
            dict.fromkeys(keys, False),
            dict.fromkeys(keys, done),
            {k: dict(cost=float(cost), waste=float(waste), served=float(served)) for k in keys},
        )
''')

write('models/reinforcement_learning/agents.py', r'''from common import *
from torch import nn
from torch.distributions import Categorical

def mlp(n, m):
    return nn.Sequential(nn.Linear(n, 48), nn.Tanh(), nn.Linear(48, m))

class Team(nn.Module):
    def __init__(self, central):
        super().__init__()
        self.central = central
        self.actors = nn.ModuleList([mlp(6, 4), mlp(6, 4)])
        self.critics = nn.ModuleList([mlp(12, 1)] if central else [mlp(6, 1), mlp(6, 1)])

    def policy(self, x):
        return Categorical(logits=torch.stack([a(x[:, i]) for i, a in enumerate(self.actors)], 1))

    def value(self, x):
        if self.central:
            return self.critics[0](x.flatten(1)).expand(-1, 2)
        return torch.cat([c(x[:, i]) for i, c in enumerate(self.critics)], 1)

    def export_actor_json(self):
        def layer_dict(seq):
            return {
                'w1': seq[0].weight.detach().cpu().tolist(),
                'b1': seq[0].bias.detach().cpu().tolist(),
                'w2': seq[2].weight.detach().cpu().tolist(),
                'b2': seq[2].bias.detach().cpu().tolist(),
            }
        return {
            'architecture': '6-48-tanh-4',
            'planner': layer_dict(self.actors[0]),
            'budget': layer_dict(self.actors[1]),
        }

def obs_tensor(o):
    return torch.from_numpy(np.stack([o['planner'], o['budget']]))

def train_team(env, central):
    team = Team(central)
    opt = torch.optim.Adam(team.parameters(), lr=0.003)
    curve = []
    for update in range(sim['updates']):
        batch, returns = [], []
        with torch.no_grad():
            for ep in range(sim['episodes_per_update']):
                x = obs_tensor(env.reset(seed=cfg['seed'] + update * sim['episodes_per_update'] + ep)[0])
                traj = []
                while env.agents:
                    pol = team.policy(x[None])
                    act = pol.sample()
                    o, r, _, _, _ = env.step(dict(zip(env.possible_agents, act[0].tolist())))
                    traj.append((x, act[0], pol.log_prob(act)[0], team.value(x[None])[0], r['planner']))
                    x = obs_tensor(o)
                returns.append(sum(t[-1] for t in traj))
                nxt = adv = torch.zeros(2)
                for x, act, logp, v, r in reversed(traj):
                    adv = r + 0.98 * nxt - v + 0.98 * 0.95 * adv
                    nxt = v
                    batch.append((x, act, logp, adv, v + adv))
        curve.append(float(np.mean(returns)))
        X, A, L, G, T = map(torch.stack, zip(*batch))
        G = (G - G.mean(0)) / (G.std(0) + 1e-7)
        for _ in range(4):
            pol = team.policy(X)
            ratio = (pol.log_prob(A) - L).exp()
            surr = torch.minimum(ratio * G, ratio.clamp(0.8, 1.2) * G)
            loss = -surr.mean() + 0.5 * (team.value(X) - T).square().mean() - 0.01 * pol.entropy().mean()
            opt.zero_grad(); loss.backward()
            nn.utils.clip_grad_norm_(team.parameters(), 0.5)
            opt.step()
        if (update + 1) % 10 == 0:
            print('MAPPO' if central else 'IPPO', f'{update+1}/{sim["updates"]}', 'mean return:', round(curve[-1], 3), flush=True)
    return team, curve
''')

write('models/reinforcement_learning/evaluation.py', r'''from .agents import *
from .environment import SlaughterbotMSMEEnv
import pandas as pd
from matplotlib.figure import Figure

def evaluate(data, d):
    policies, curves = {}, {}
    for name in ['IPPO', 'MAPPO']:
        policies[name], curves[name] = train_team(
            SlaughterbotMSMEEnv(d.perishability.iloc[data['train'].tolist()]),
            name == 'MAPPO',
        )
    torch.save({k: v.state_dict() for k, v in policies.items()}, R / 'rl_policies.pt')
    json_policies = {
        'format': 'SB4-rl-policies',
        'source': tag,
        'seed': cfg['seed'],
        'updates': sim['updates'],
        'policies': {k: v.export_actor_json() for k, v in policies.items()},
        'training_returns': curves,
    }
    save(O / 'rl_policies.json', json_policies)

    rows = []
    for sc in sim['scenarios']:
        env = SlaughterbotMSMEEnv(d.perishability.iloc[data['test'].tolist()], sc)
        for seed in range(100000, 100000 + sim['eval_seeds']):
            for name in ['Random', 'RuleBased', *policies]:
                rng = np.random.default_rng(seed + 91)
                o, _ = env.reset(seed=seed)
                total = cost = waste = served = 0.0
                while env.agents:
                    if name == 'Random':
                        a = rng.integers(4, size=2)
                    elif name == 'RuleBased':
                        a = [3 if env.demand > 9 else 2, 2 if env.cash > 180 else 1]
                    else:
                        with torch.no_grad():
                            a = policies[name].policy(obs_tensor(o)[None]).probs.argmax(-1)[0].tolist()
                    o, r, _, _, info = env.step(dict(zip(env.agents, a)))
                    total += r['planner']
                    cost += info['planner']['cost']
                    waste += info['planner']['waste']
                    served += info['planner']['served']
                rows.append([tag, sc, seed, name, total, cost, waste, served])

    df = pd.DataFrame(rows, columns=['source', 'scenario', 'seed', 'policy', 'reward', 'cost', 'waste', 'served'])
    df.to_csv(R / 'rl_evaluation_results.csv', index=False)
    means = df.groupby(['scenario', 'policy'])[['reward', 'cost', 'waste', 'served']].mean().reset_index()
    save(R / 'rl_summary.json', dict(source=tag, training_returns=curves, means=means.to_dict('records')))

    fig = Figure(figsize=(9, 4), layout='constrained')
    ax, bx = fig.subplots(1, 2)
    for name, y in curves.items():
        ax.plot(range(1, len(y) + 1), y, label=name)
    for name, g in means.groupby('policy'):
        bx.scatter(g.cost, g.waste, label=name, s=42)
    ax.set(xlabel='Update', ylabel='Training Return'); ax.legend()
    bx.set(xlabel='Cost Units', ylabel='Waste Units'); bx.legend()
    fig.suptitle(f'{tag}  /  IPPO vs MAPPO vs Baselines')
    fig.savefig(P / 'figures/rl_pareto.png', dpi=140)
    return means
''')
print('RL environment, PPO/GAE agents, and JSON weight exporter written.')
"""),

    md("v4-s6", "## 06 / Training, ONNX Export & Web Bundle Builder"),
    code("v4-c6", """
write('train.py', r'''from common import *
from models.vision.classifier import classifier
from models.vision.segmentation import TinyUNetV4
from models.multimodal.fusion import GatedMultimodalFusion
from torch.utils.data import TensorDataset, DataLoader
import torch.nn.functional as F
from sklearn.metrics import precision_recall_fscore_support, confusion_matrix

def augment_rgb(X):
    # Mild brightness/contrast/noise domain randomization
    b = (torch.rand(X.size(0), 1, 1, 1, device=X.device) - 0.5) * 0.16
    c = 0.88 + torch.rand(X.size(0), 1, 1, 1, device=X.device) * 0.24
    return ((X - 0.5) * c + 0.5 + b + torch.randn_like(X) * 0.015).clamp(0.0, 1.0)

def multiclass_dice_loss(logits, target):
    probs = F.softmax(logits, dim=1)
    one_hot = F.one_hot(target, num_classes=logits.size(1)).permute(0, 3, 1, 2).float()
    inter = (probs * one_hot).sum(dim=(0, 2, 3))
    denom = probs.sum(dim=(0, 2, 3)) + one_hot.sum(dim=(0, 2, 3))
    return 1.0 - ((2.0 * inter + 1e-5) / (denom + 1e-5)).mean()

def export_onnx_and_json(c, s, f, mu, sd, size):
    c.eval(); s.eval(); f.eval()
    try:
        torch.onnx.export(c, torch.randn(1, 3, size, size), str(O / 'vision_classifier.onnx'),
                          input_names=['rgb'], output_names=['logits'], opset_version=18)
        torch.onnx.export(s, torch.randn(1, 3, size, size), str(O / 'vision_unet_v4.onnx'),
                          input_names=['rgb'], output_names=['mask_logits'], opset_version=18)
        torch.onnx.export(f, (torch.randn(1, 12), torch.randn(1, 1, 64, 64), torch.ones(1, 2)),
                          str(O / 'multimodal_fusion.onnx'),
                          input_names=['audio_features', 'ultrasound', 'flags'],
                          output_names=['fusion_logits', 'audio_logits', 'ultrasound_logits'], opset_version=18)
        print('ONNX web models exported to exports/web/', flush=True)
    except Exception as e:
        print('ONNX export skipped:', type(e).__name__, e, flush=True)

    # Fold BatchNorm1d into fc1 weights so browser can run AcousticBranch in pure TS with zero deps!
    ac = f.ac
    w_bn = ac.bn.weight.detach() / torch.sqrt(ac.bn.running_var.detach() + ac.bn.eps)
    b_bn = ac.bn.bias.detach() - ac.bn.running_mean.detach() * w_bn
    w1_folded = ac.fc1.weight.detach() * w_bn[:, None]
    b1_folded = ac.fc1.bias.detach() * w_bn + b_bn
    save(O / 'acoustic_model.json', {
        'format': 'SB4-acoustic-mlp',
        'source': tag,
        'architecture': '12-32-relu-3',
        'mean': mu.tolist(),
        'std': sd.tolist(),
        'labels': tiers,
        'w1': w1_folded.tolist(),
        'b1': b1_folded.tolist(),
        'w2': ac.head.weight.detach().tolist(),
        'b2': ac.head.bias.detach().tolist(),
    })

def train(d):
    tr, te = d['train'], d['test']
    size = hp['size']
    x = F.interpolate(d['rgb'].permute(0, 3, 1, 2).float() / 255.0, size, mode='bilinear', align_corners=False)
    m = F.interpolate(d['mask'][:, None].float(), size, mode='nearest').squeeze(1).long()
    u = F.interpolate(d['us'][:, None].float() / 255.0, 64, mode='bilinear', align_corners=False)
    mu = d['ac'][tr].mean(0)
    sd = d['ac'][tr].std(0).clamp_min(1e-6)
    a = (d['ac'] - mu) / sd

    ds = TensorDataset(x[tr], m[tr], a[tr], u[tr], d['y'][tr])
    loader = DataLoader(ds, hp['batch'], shuffle=True, drop_last=len(ds) % hp['batch'] == 1)
    nets = [net.to(device) for net in (classifier(cfg['use_pretrained_mobilenet']), TinyUNetV4(6), GatedMultimodalFusion())]
    c, s, f = nets
    opt = torch.optim.AdamW([p for net in nets for p in net.parameters()], lr=mc['lr'], weight_decay=1e-4)
    sched = torch.optim.lr_scheduler.CosineAnnealingLR(opt, T_max=hp['epochs'])
    history = []

    for epoch in range(hp['epochs']):
        c.train(); s.train(); f.train()
        total = 0.0
        for X, M, A, U, Y in loader:
            X, M, A, U, Y = [v.to(device) for v in (X, M, A, U, Y)]
            X_aug = augment_rgb(X)
            z = torch.rand(len(Y), device=device)
            flags = torch.stack([z > 0.15, z < 0.80], 1).float()
            out, ac_out, us_out = f(A, U, flags)
            seg_logits = s(X_aug)
            loss_seg = F.cross_entropy(seg_logits, M) + multiclass_dice_loss(seg_logits, M)
            loss_cls = sum(F.cross_entropy(pred, Y) for pred in [c(X_aug), out, ac_out, us_out])
            loss = loss_cls + 1.5 * loss_seg
            opt.zero_grad(); loss.backward(); opt.step()
            total += loss.item()
        sched.step()
        history.append(total / len(loader))
        print(f'[{device}] Epoch {epoch+1}/{hp["epochs"]} | joint loss = {history[-1]:.4f}', flush=True)

    for net, name in zip(nets, ['vision_classifier', 'vision_unet_v4', 'multimodal_models']):
        net.cpu().eval()
        torch.save(dict(state=net.state_dict(), size=size, mean=mu.tolist(), std=sd.tolist(), classes=tissue_classes, source=tag), R / f'{name}.pt')

    export_onnx_and_json(c, s, f, mu, sd, size)

    with torch.no_grad():
        pred = c(x[te]).argmax(1)
        y = d['y'][te]
        p, r, b, _ = precision_recall_fscore_support(y, pred, labels=[0, 1, 2], average='macro', zero_division=0)
        save(R / 'vision_metrics.json', dict(
            source=tag, accuracy=float((pred == y).float().mean()),
            macro_precision=float(p), macro_recall=float(r), macro_f1=float(b),
            labels=tiers, confusion_matrix=confusion_matrix(y, pred, labels=[0, 1, 2]),
        ))

        seg_pred = s(x[te]).argmax(1)
        per_class_iou, per_class_dice = {}, {}
        for cid, cname in enumerate(tissue_classes):
            pm = (seg_pred == cid)
            tm = (m[te] == cid)
            inter = (pm & tm).sum().item()
            union = (pm | tm).sum().item()
            denom = pm.sum().item() + tm.sum().item()
            per_class_iou[cname] = round(inter / (union + 1e-8), 4)
            per_class_dice[cname] = round(2 * inter / (denom + 1e-8), 4)
        save(R / 'segmentation_metrics.json', dict(
            source=tag,
            classes=tissue_classes,
            mean_iou=float(np.mean(list(per_class_iou.values()))),
            mean_dice=float(np.mean(list(per_class_dice.values()))),
            per_class_iou=per_class_iou,
            per_class_dice=per_class_dice,
        ))

        flags = torch.ones(len(te), 2)
        both, ac_out, us_out = f(a[te], u[te], flags)
        flags_no_us = flags.clone(); flags_no_us[:, 1] = 0
        no_us = f(a[te], u[te], flags_no_us)[0]
        save(R / 'multimodal_metrics.json', dict(
            source=tag,
            full_accuracy=float((both.argmax(1) == y).float().mean()),
            audio_accuracy=float((ac_out.argmax(1) == y).float().mean()),
            ultrasound_accuracy=float((us_out.argmax(1) == y).float().mean()),
            missing_ultrasound_accuracy=float((no_us.argmax(1) == y).float().mean()),
        ))
    return history
''')

write('run_v4.py', r'''from common import *
import base64, io, random, shutil
from PIL import Image
from scipy.io import wavfile
import torch.nn.functional as F
from models.synthetic.validation import build
from models.synthetic.multimodal_generator import synthesize_3d_meat_volume
from models.vision.classifier import classifier
from models.vision.segmentation import TinyUNetV4
from models.multimodal.fusion import GatedMultimodalFusion
from train import train
from models.reinforcement_learning.evaluation import evaluate

def png_b64(arr, mode=None):
    buf = io.BytesIO()
    Image.fromarray(arr, mode=mode).save(buf, format='PNG')
    return 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode()

def pipeline():
    seed = cfg['seed']
    random.seed(seed); np.random.seed(seed); torch.manual_seed(seed)
    data, d = build()
    losses = train(data)
    means = evaluate(data, d)

    # Load trained checkpoints & export exhibition_run.json (SB4-exhibit) directly for AI Lab!
    c_ck = torch.load(R / 'vision_classifier.pt', map_location='cpu', weights_only=False)
    s_ck = torch.load(R / 'vision_unet_v4.pt', map_location='cpu', weights_only=False)
    f_ck = torch.load(R / 'multimodal_models.pt', map_location='cpu', weights_only=False)
    cls_net = classifier(False); cls_net.load_state_dict(c_ck['state']); cls_net.eval()
    seg_net = TinyUNetV4(6); seg_net.load_state_dict(s_ck['state']); seg_net.eval()
    fus_net = GatedMultimodalFusion(); fus_net.load_state_dict(f_ck['state']); fus_net.eval()

    palette = np.array(tissue_colors, dtype='uint8')
    mu, sd = torch.tensor(f_ck['mean']), torch.tensor(f_ck['std'])
    featured_ids = data['test'][:10].tolist()
    rows = []
    with torch.no_grad():
        for i in featured_ids:
            row = d.iloc[int(i)]
            rgb = np.array(Image.open(S / f'images/{i}.png'))
            ref_mask = np.array(Image.open(S / f'masks/{i}.png'))
            us = np.array(Image.open(S / f'ultrasound/{i}.png'))
            _, wav = wavfile.read(S / f'audio/{i}.wav')
            vol, _ = synthesize_3d_meat_volume(row, seed + int(i))

            x = F.interpolate(torch.tensor(rgb).permute(2, 0, 1)[None].float() / 255.0, s_ck['size'], mode='bilinear', align_corners=False)
            pred_mask = seg_net(x).argmax(1)[0].numpy().astype('uint8')
            pred_mask_128 = np.array(Image.fromarray(pred_mask).resize((128, 128), Image.Resampling.NEAREST))
            cls_probs = F.softmax(cls_net(x), dim=-1)[0].tolist()

            ac_vec = (data['ac'][int(i)][None] - mu) / sd
            us_t = F.interpolate(torch.tensor(us)[None, None].float() / 255.0, 64, mode='bilinear', align_corners=False)
            both_p = F.softmax(fus_net(ac_vec, us_t, torch.ones(1, 2))[0], dim=-1)[0].tolist()
            ac_p = F.softmax(fus_net.ac(ac_vec), dim=-1)[0].tolist()
            us_p = F.softmax(fus_net.us(us_t), dim=-1)[0].tolist()
            no_us_p = F.softmax(fus_net(ac_vec, us_t, torch.tensor([[1.0, 0.0]]))[0], dim=-1)[0].tolist()

            pcts = {cname: round(float((pred_mask_128 == cid).mean() * 100.0), 2) for cid, cname in enumerate(tissue_classes)}
            rows.append(dict(
                id=int(i),
                species=str(row.species),
                fat_pct=round(float(row.fat_pct), 2),
                marbling_fat_pct=round(float(row.marbling_fat_pct), 2),
                subcut_fat_pct=round(float(row.subcut_fat_pct), 2),
                cartilage_pct=round(float(row.cartilage_pct), 2),
                fascia_pct=round(float(row.fascia_pct), 2),
                bone_pct=round(float(row.bone_pct), 2),
                pH=round(float(row.pH), 2),
                moisture_pct=round(float(row.moisture_pct), 2),
                WBSF=round(float(row.WBSF), 2),
                drip_loss=round(float(row.drip_loss), 2),
                tier=str(row.tier),
                perishability=round(float(row.perishability), 3),
                rgb=png_b64(rgb),
                refMask=png_b64(palette[ref_mask]),
                predMask=png_b64(palette[pred_mask_128]),
                ultrasound=png_b64(us),
                predicted_tissue_pct=pcts,
                wave=wav[np.linspace(0, len(wav) - 1, 340, dtype=int)].astype(float).round(5).tolist(),
                acousticFeatures=[round(float(v), 5) for v in data['ac'][int(i)].tolist()],
                predictions=dict(
                    vision=dict(tier=tiers[int(np.argmax(cls_probs))], probs=[round(v, 4) for v in cls_probs]),
                    acoustic=dict(tier=tiers[int(np.argmax(ac_p))], probs=[round(v, 4) for v in ac_p]),
                    ultrasound=dict(tier=tiers[int(np.argmax(us_p))], probs=[round(v, 4) for v in us_p]),
                    fusion=dict(tier=tiers[int(np.argmax(both_p))], probs=[round(v, 4) for v in both_p]),
                    fusionAudioOnly=dict(tier=tiers[int(np.argmax(no_us_p))], probs=[round(v, 4) for v in no_us_p]),
                ),
                volume=vol.flatten().tolist(),
            ))

    scores = {k: json.loads((R / f'{k}_metrics.json').read_text()) for k in ['vision', 'segmentation', 'multimodal']}
    rl_sum = json.loads((R / 'rl_summary.json').read_text())
    bundle = dict(
        format='SB4-exhibit',
        origin='colab_pytorch',
        source=tag,
        seed=seed,
        count=len(d),
        testCount=len(data['test']),
        evalSeeds=sim['eval_seeds'],
        tissueClasses=tissue_classes,
        tissueColors=tissue_colors,
        losses=[round(v, 4) for v in losses],
        scores=scores,
        rl=rl_sum,
        rlPolicies=json.loads((O / 'rl_policies.json').read_text()),
        acousticModel=json.loads((O / 'acoustic_model.json').read_text()),
        rows=rows,
    )
    save(O / 'exhibition_run.json', bundle)
    save(R / 'exhibition_run.json', bundle)
    archive = shutil.make_archive(str(ROOT.parent / 'Slaughterbot_Complete_v4'), 'zip', ROOT.parent, ROOT.name)
    print('Done! Archive created:', archive)
    return bundle, scores, means

if __name__ == '__main__':
    pipeline()
''')
print('Trainer, ONNX exporter, and SB4-exhibit bundle builder written.')
"""),

    md("v4-s7", "## 07 / Run Full Pipeline (Generate Data → Train Multi-Class Models → Train RL → Export ONNX & JSON)"),
    code("v4-c7", """
from run_v4 import pipeline
from IPython.display import Image, display
import json

bundle, scores, means = pipeline()
print('\\n=== Vision Classification (3-Tier) ===')
print(json.dumps(scores['vision'], indent=2))
print('\\n=== 6-Class TinyUNetV4 Segmentation ===')
print(json.dumps(scores['segmentation'], indent=2))
print('\\n=== Multimodal Fusion Ablation ===')
print(json.dumps(scores['multimodal'], indent=2))
print('\\n=== RL Mean Episode Totals (12 Eval Seeds per Scenario) ===')
print(means.round(2).to_string(index=False))

display(Image(filename=str(root / 'reports/figures/twin_analysis.png')))
display(Image(filename=str(root / 'reports/figures/rl_pareto.png')))
"""),

    md("v4-s8", """
## 08 / Download Files to Upload into the Slaughterbot AI Lab
Click the buttons below to download:
1. **`exhibition_run.json`** — drop this straight into the AI Lab's **Load Colab Run** box to instantly connect ALL 4 live sections (Vision, Dataset, Sound, RL)!
2. **`rl_policies.json`** — standalone trained `IPPO` & `MAPPO` weights (`6→48→4`).
3. **`vision_unet_v4.onnx`** — standalone 6-class `TinyUNetV4` for live browser ONNX inference.
4. **`Slaughterbot_Complete_v4.zip`** — full archive with PyTorch `.pt` checkpoints, CSV/JSON/Parquet data, metrics, and figures.
"""),
    code("v4-c8", """
import ipywidgets as widgets
from google.colab import files
from IPython.display import display

downloads = [
    ('exhibition_run.json (Drop into AI Lab)', root / 'exports/web/exhibition_run.json'),
    ('rl_policies.json (IPPO + MAPPO)', root / 'exports/web/rl_policies.json'),
    ('acoustic_model.json (12-32-3 MLP)', root / 'exports/web/acoustic_model.json'),
    ('vision_unet_v4.onnx (6-Class Seg)', root / 'exports/web/vision_unet_v4.onnx'),
    ('Complete Archive ZIP (All Outputs)', root.parent / 'Slaughterbot_Complete_v4.zip'),
]

def make_btn(label, path):
    exists = path.exists()
    b = widgets.Button(
        description=label if exists else f'{label} (unavailable)',
        disabled=not exists,
        layout=widgets.Layout(width='340px'),
        button_style='info' if exists else '',
    )
    if exists:
        b.on_click(lambda _: files.download(str(path)))
    return b

display(widgets.VBox([make_btn(label, p) for label, p in downloads]))
"""),
]

nb = {
    "nbformat": 4,
    "nbformat_minor": 5,
    "metadata": {
        "colab": {
            "name": "Slaughterbot_v4_Colab.ipynb",
            "provenance": [],
            "toc_visible": True,
        },
        "kernelspec": {"name": "python3", "display_name": "Python 3"},
        "language_info": {"name": "python"},
    },
    "cells": cells,
}

OUT_PATH.write_text(json.dumps(nb, indent=2), encoding="utf8")
print(f"Wrote {OUT_PATH} ({OUT_PATH.stat().st_size:,} bytes, {len(cells)} cells)")
