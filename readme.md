# Fine-Tuning Phi-4 14B with QLoRA — Medical Terminology Expert

A complete guide to fine-tuning Microsoft's Phi-4 14B model locally on an NVIDIA RTX 5060 Ti (16 GB) using QLoRA + Unsloth. Trained on 1000 medical terminology examples in 25 minutes.

---

## What This Project Does

Takes a pre-trained Phi-4 14B model and teaches it to break down any medical term with:
- Etymology (word origins)
- Prefix/suffix breakdown
- Clinical definitions
- Multiple contexts (cardiology, neurology, etc.)
- Related terms and root families

**Before fine-tuning:** Generic responses
**After fine-tuning:** Structured, detailed medical terminology breakdowns

---

## Hardware Requirements

| Component | Minimum | This Project |
|-----------|---------|--------------|
| GPU | 16 GB VRAM | NVIDIA RTX 5060 Ti (16 GB) |
| RAM | 16 GB | 32 GB recommended |
| Storage | 20 GB free | For model + checkpoints |
| OS | Windows 10/11 + WSL2 | Windows 11 + Ubuntu WSL2 |

---

## Project Structure

```
E:\Projects\LLM-FineTuning\
├── models\
│   └── phi-4-14b\              ← Downloaded base model (~8 GB)
├── data\
│   └── train.json              ← 1000 medical terminology examples
├── outputs\
│   └── adapter\                ← Trained LoRA adapter (Run 1: rank 8, 3 epochs)
├── outputs_Lora_16_Epoch_2\
│   └── adapter\                ← Trained LoRA adapter (Run 2: rank 16, 2 epochs)
├── scripts\
│   ├── train.py                ← Training script (WSL2)
│   ├── inference.py            ← Test your model
│   └── train.ipynb             ← Jupyter notebook version
├── fine-env\                   ← Windows Python 3.11 venv
├── fine-env-wsl\               ← WSL2 Python 3.10 venv
└── readme.md                   ← This file
```

---

## How It Works — The Concepts

### What is Fine-Tuning?
Taking a pre-trained model (already knows language) and teaching it a specific task/style using your own data. Like hiring an expert and giving them a specialized training manual.

### What is QLoRA?
**Q** = Quantized (model compressed to 4-bit to fit in GPU)
**LoRA** = Low-Rank Adaptation (only train tiny adapter layers, not the full model)

Result: Train a 14B parameter model on a 16 GB GPU by:
1. Freezing the base model in 4-bit (9 GB VRAM)
2. Adding small trainable adapters (0.45% of parameters)
3. Only updating the adapters during training

### What is Unsloth?
A library that makes QLoRA training 2x faster with optimized CUDA kernels. Handles model loading, adapter attachment, and training optimization automatically.

### Key Training Parameters Explained

| Parameter | What it does | Our value |
|-----------|-------------|-----------|
| `MAX_SEQ_LEN` | Max tokens per example (longer = more VRAM) | 512 |
| `LORA_RANK` | Size of adapter (higher = more capacity, slower) | 16 |
| `EPOCHS` | Times through entire dataset (more = risk of memorization) | 2 |
| `BATCH_SIZE` | Examples processed at once (lower = less VRAM) | 1 |
| `GRAD_ACCUM` | Simulates larger batch (batch × accum = effective batch) | 8 |
| `LEARNING_RATE` | How big each weight update is | 2e-4 |
| `bf16` | Use BFloat16 precision (faster on modern GPUs) | True |
| `paged_adamw_8bit` | Memory-efficient optimizer | Yes |

---

## Setup Guide — Step by Step

### Step 1: Install Python 3.11 (Windows)

Download from: https://www.python.org/downloads/release/python-3119/
- Choose "Windows installer (64-bit)" (25 MB)
- Check "Install for all users"
- Do NOT check "Add to PATH" if you have another Python version

### Step 2: Login to HuggingFace

Create a free account at https://huggingface.co, then get a token:
- Go to https://huggingface.co/settings/tokens
- Click "New token" → name it anything → select "Read" access
- Copy the token

```powershell
# Login (paste your token when prompted)
hf auth login
```

### Step 3: Download Phi-4 14B (pre-quantized, 4-bit)

```powershell
# Downloads ~8 GB into models\phi-4-14b\
hf download unsloth/Phi-4-bnb-4bit --local-dir E:\Projects\LLM-FineTuning\models\phi-4-14b
```

This is already quantized to 4-bit by Unsloth — ready for training, no conversion needed.

### Step 4: Create Python Virtual Environment (Windows)

```powershell
# Use Python 3.11 specifically
& "C:\Users\Alignminds\AppData\Local\Programs\Python\Python311\python.exe" -m venv fine-env

# Activate it
fine-env\Scripts\activate

# Verify
python --version  # Should show Python 3.11.9
```

### Step 5: Install PyTorch with CUDA 13.0 (for RTX 5060 Ti Blackwell)

```powershell
# IMPORTANT: RTX 5060 Ti needs cu130 (not cu126)
pip install --pre torch torchvision torchaudio --index-url https://download.pytorch.org/whl/nightly/cu130
```

### Step 6: Verify GPU Detection

```powershell
python -c "import torch; print('CUDA:', torch.cuda.is_available()); print('GPU:', torch.cuda.get_device_name(0)); print('VRAM:', round(torch.cuda.get_device_properties(0).total_memory/1e9,1), 'GB')"
```

Expected output:
```
CUDA: True
GPU: NVIDIA GeForce RTX 5060 Ti
VRAM: 17.1 GB
```

### Step 7: Install Training Libraries

```powershell
pip install transformers>=4.44.0 peft>=0.12.0 accelerate>=0.33.0 datasets>=2.21.0 trl>=0.10.0 bitsandbytes>=0.45.0 sentencepiece protobuf huggingface_hub xformers scipy einops
```

### Step 8: Install Unsloth (must be after other packages)

```powershell
pip install "unsloth @ git+https://github.com/unslothai/unsloth.git"
```

### Step 9: Install Missing Dependencies

```powershell
pip install unsloth_zoo
pip install triton-windows
```

### Step 10: Verify Everything Works

```powershell
python -c "from unsloth import FastLanguageModel; print('Unsloth ready')"
```

Should print: `Unsloth ready` (ignore warnings about torchvision or Flash Attention)

---

## WSL2 Setup (Recommended for Training)

WSL2 (Windows Subsystem for Linux) gives better GPU utilization and avoids Windows WDDM overhead.

### Why WSL2 is better for training:
- No Windows WDDM driver overhead (~3 GB VRAM saved)
- Higher GPU power utilization (150W vs 32-48W on Windows)
- Training is 3-4x faster
- No risk of Windows sleep/update interrupting

### WSL2 Installation:

```bash
# In Ubuntu WSL2 terminal:
sudo apt update && sudo apt install python3-pip python3-venv -y

cd /mnt/e/Projects/LLM-FineTuning
python3 -m venv fine-env-wsl
source fine-env-wsl/bin/activate

# Install PyTorch (cu128 for WSL2)
pip install torch --pre --index-url https://download.pytorch.org/whl/nightly/cu128

# Install training packages
pip install unsloth transformers datasets trl peft accelerate bitsandbytes

# Verify
python3 -c "import torch; print('CUDA:', torch.cuda.is_available()); print('GPU:', torch.cuda.get_device_name(0))"
```

---

## Training — How to Run

### Using WSL2 (recommended):

```bash
cd /mnt/e/Projects/LLM-FineTuning
source fine-env-wsl/bin/activate
python3 scripts/train.py
```

### Monitor GPU during training (open second terminal):

```bash
nvidia-smi -l 2
```

### Expected during training:
```
VRAM:     12-13 GB / 16 GB
Power:    140-155W
GPU-Util: 90-99%
Temp:     65-70°C
Time:     25-40 minutes
```

---

## Training Results

### Run 1: LoRA Rank 8, 3 Epochs
```
Time:            37 minutes
Final loss:      0.2108 (ended at 0.031)
Trainable:       32M params (0.22%)
Issue:           Some repetition in outputs (slight overfitting)
Adapter saved:   outputs/adapter/
```

### Run 2: LoRA Rank 16, 2 Epochs (Better)
```
Time:            25 minutes
Final loss:      0.2627 (ended at 0.033)
Trainable:       65M params (0.45%)
Result:          Less repetition, better generalization
Adapter saved:   outputs_Lora_16_Epoch_2/adapter/
```

### Loss Progression (Run 2):
```
Step 10:  3.039  (model doesn't know format)
Step 20:  1.834  (starting to learn)
Step 30:  0.584  (learning fast)
Step 40:  0.226  (good progress)
Step 50:  0.070  (learned the format)
Step 125: 0.042  (epoch 1 complete, checkpoint saved)
Step 250: 0.033  (epoch 2 complete, training done)
```

---

## Testing Your Model

### Run inference:

```bash
cd /mnt/e/Projects/LLM-FineTuning
source fine-env-wsl/bin/activate
python3 scripts/inference.py
```

This loads the adapter, runs 3 automatic tests on unseen terms, then enters interactive mode where you can type any medical term.

### Example output (Cholangiocarcinoma — not in training data):

```
<think>Breaking down: cholangi- (bile duct) + -carcinoma (malignant tumor)</think>

## CHOLANGIOCARCINOMA

**Word Breakdown:**
- cholangi = bile duct
- -carcinoma = malignant tumor

**Clinical Definition:**
Malignant tumor originating in the bile duct...

**Related Terms:**
- cholangiopathy
- cholangioscopy
...
```

---

## Dataset Format

The training data uses Alpaca JSON format in `data/train.json`:

```json
[
  {
    "instruction": "Explain the medical term 'Hepatomegaly' in complete detail...",
    "input": "",
    "output": "<think>Breaking down: hepato- (liver) + -megaly (enlargement)...</think>\n\n## HEPATOMEGALY\n\n**Pronunciation:** hep-at-oh-MEG-ah-lee\n\n**Word Breakdown:**\n- hepato- = liver..."
  }
]
```

Key rules:
- Every example needs `instruction` and `output`
- `input` is optional (empty string if not used)
- Output should be exactly what you want the model to generate
- 995 examples used (5 filtered for being too long)

---

## Quantization Explained

| Precision | Bits | Phi-4 14B Size | Quality vs Full |
|-----------|------|----------------|-----------------|
| FP32 (full) | 32 | ~56 GB | 100% |
| FP16 (half) | 16 | ~28 GB | 99.9% |
| INT8 | 8 | ~14 GB | 99% |
| NF4 (4-bit) | 4 | ~8 GB | 95-98% |

We use NF4 (Normal Float 4-bit):
- Each weight stored as one of 16 possible values
- Values are spaced according to bell curve (more precision near zero)
- Grouped in blocks of 64 with a scale factor
- Base model stays in 4-bit (frozen), LoRA adapters train in FP16

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| CUDA out of memory | Reduce `MAX_SEQ_LEN` to 512 or 256 |
| `huggingface-cli` deprecated | Use `hf` instead (e.g., `hf auth login`) |
| PyTorch overwritten to CPU | Reinstall with `--index-url` flag after other packages |
| Unsloth can't find GPU | Reinstall PyTorch GPU version (it got overwritten) |
| Input longer than MAX_SEQ_LEN | Add the filter step to remove long examples |
| Training too slow on Windows | Use WSL2 instead (3-4x faster) |
| Loss too low (< 0.03) | Reduce epochs or add more diverse data |
| Repetition in outputs | Increase LoRA rank, reduce epochs, add `repetition_penalty=1.3` |

---

## Next Steps

1. **Improve dataset** — Add more diverse examples, fix related terms accuracy
2. **Export to GGUF** — Convert adapter to GGUF format for use with Ollama
3. **Run with Ollama** — `ollama create medical-terms -f Modelfile`
4. **Build API** — Wrap in FastAPI for other apps to call
5. **Try different tasks** — Customer support, code review, etc.

---

## Key Learnings

1. **Fine-tuning ≠ training from scratch** — You're adding knowledge, not replacing it
2. **More epochs ≠ better** — With small datasets, 2-3 epochs is optimal
3. **Higher LoRA rank = better quality** but slower training
4. **WSL2 >> Windows** for GPU training (3-4x faster, less VRAM overhead)
5. **Filter your data** — One too-long example can crash the entire training
6. **Loss below 0.05 = model has learned** — Going lower risks memorization
7. **The adapter is tiny** (~100 MB) compared to the base model (8 GB)

---

## Credits

- **Model:** Microsoft Phi-4 14B (quantized by Unsloth)
- **Training:** Unsloth + QLoRA + HuggingFace TRL
- **Hardware:** NVIDIA RTX 5060 Ti 16 GB
- **Dataset:** 1000 medical terminology examples (custom)
