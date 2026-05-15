import { useState } from "react";

const SECTIONS = [
  { id: "model",   icon: "🧠", label: "1. Choose model",       sub: "Not just Llama" },
  { id: "vscode",  icon: "💻", label: "2. VSCode setup",       sub: "Project structure" },
  { id: "env",     icon: "⚙️", label: "3. Environment",        sub: "Blackwell install" },
  { id: "dataset", icon: "📦", label: "4. Build dataset",      sub: "From scratch" },
  { id: "train",   icon: "🔥", label: "5. Fine-tune",          sub: "Complete code" },
  { id: "test",    icon: "🧪", label: "6. Test model",         sub: "Inference script" },
  { id: "export",  icon: "🚀", label: "7. Export & deploy",    sub: "Ollama + GGUF" },
];

function CopyBtn({ text }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1800); }}
      style={{ position:"absolute", top:8, right:8, padding:"3px 10px", fontSize:11, border:"0.5px solid rgba(255,255,255,0.2)", borderRadius:6, background:"rgba(255,255,255,0.08)", color:"#cdd6f4", cursor:"pointer" }}
    >{copied ? "✓ copied" : "copy"}</button>
  );
}

function Code({ children, lang = "" }) {
  return (
    <div style={{ position:"relative", margin:"12px 0" }}>
      {lang && <div style={{ position:"absolute", top:8, left:12, fontSize:10, color:"#6c7086", fontFamily:"monospace", textTransform:"uppercase", letterSpacing:1 }}>{lang}</div>}
      <pre style={{ background:"#1e1e2e", border:"0.5px solid #313244", borderRadius:10, padding: lang ? "32px 14px 14px" : "14px", fontFamily:"'JetBrains Mono',Consolas,monospace", fontSize:12.5, lineHeight:1.7, color:"#cdd6f4", overflowX:"auto", whiteSpace:"pre-wrap", margin:0 }}>
        {children}
      </pre>
      <CopyBtn text={children} />
    </div>
  );
}

function Box({ type = "info", children }) {
  const styles = {
    info:    { bg:"#1e3a5f", border:"#2d5986", color:"#89b4fa", icon:"ℹ" },
    warn:    { bg:"#3d2a00", border:"#7a5200", color:"#fab387", icon:"⚠" },
    success: { bg:"#1a2e1a", border:"#2d5a2d", color:"#a6e3a1", icon:"✓" },
    tip:     { bg:"#2a1f3d", border:"#5a3d7a", color:"#cba6f7", icon:"💡" },
  };
  const s = styles[type];
  return (
    <div style={{ background:s.bg, border:`0.5px solid ${s.border}`, borderRadius:10, padding:"10px 14px", margin:"12px 0", color:s.color, fontSize:13, lineHeight:1.6 }}>
      <span style={{ marginRight:8, fontWeight:500 }}>{s.icon}</span>{children}
    </div>
  );
}

function H2({ children }) {
  return <div style={{ fontSize:18, fontWeight:600, color:"#cdd6f4", margin:"0 0 6px", letterSpacing:-0.3 }}>{children}</div>;
}
function H3({ children }) {
  return <div style={{ fontSize:14, fontWeight:600, color:"#89b4fa", margin:"20px 0 6px", textTransform:"uppercase", letterSpacing:1, fontSize:11 }}>{children}</div>;
}
function P({ children }) {
  return <p style={{ fontSize:13.5, color:"#a6adc8", lineHeight:1.7, margin:"6px 0 10px" }}>{children}</p>;
}

const SECTIONS_CONTENT = {

model: () => (
  <div>
    <H2>Choose your model — not just Llama</H2>
    <P>There are 6 major model families. For fine-tuning on your RTX 5060 Ti 16 GB, the best choices are Mistral 7B or Llama 3.1 8B. Here is the full picture:</P>

    <H3>Recommended for fine-tuning on your GPU</H3>
    {[
      { name:"Mistral 7B Instruct v0.3", org:"Mistral AI", vram:"~7 GB Q4", why:"Best for fine-tuning — most responsive to new data. Ideal first choice.", where:"huggingface.co/mistralai/Mistral-7B-Instruct-v0.3", tag:"★ Top pick", tagColor:"#a6e3a1" },
      { name:"Llama 3.1 8B Instruct", org:"Meta", vram:"~8 GB FP16", why:"Most widely used. Huge community, tons of tutorials. Excellent quality.", where:"huggingface.co/meta-llama/Meta-Llama-3.1-8B-Instruct", tag:"Most popular", tagColor:"#89b4fa" },
      { name:"Phi-4 Mini 3.8B", org:"Microsoft", vram:"~2.5 GB Q4", why:"Tiny but smart. Best reasoning at its size. Trains in 15 mins.", where:"huggingface.co/microsoft/phi-4-mini-instruct", tag:"Fastest train", tagColor:"#cba6f7" },
      { name:"Phi-4 14B", org:"Microsoft", vram:"~9 GB Q4", why:"Outstanding reasoning and analysis. Fits your 16 GB easily.", where:"huggingface.co/microsoft/phi-4", tag:"Best reasoning", tagColor:"#f9e2af" },
      { name:"Qwen 2.5 7B Instruct", org:"Alibaba", vram:"~5 GB Q4", why:"Best multilingual. Perfect if your data is in Indian languages or mixed.", where:"huggingface.co/Qwen/Qwen2.5-7B-Instruct", tag:"Multilingual", tagColor:"#fab387" },
      { name:"Gemma 2 9B Instruct", org:"Google", vram:"~6 GB Q4", why:"Very fast inference after training. Good for production deployment.", where:"huggingface.co/google/gemma-2-9b-it", tag:"Fast inference", tagColor:"#94e2d5" },
    ].map((m, i) => (
      <div key={i} style={{ background:i===0?"#1a2e1a":"#181825", border:`0.5px solid ${i===0?"#2d5a2d":"#313244"}`, borderRadius:10, padding:"12px 14px", marginBottom:8 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:6 }}>
          <div>
            <span style={{ fontSize:14, fontWeight:600, color:"#cdd6f4" }}>{m.name}</span>
            <span style={{ fontSize:11, color:"#6c7086", marginLeft:8 }}>by {m.org}</span>
            <span style={{ marginLeft:8, padding:"2px 7px", borderRadius:4, background:"rgba(255,255,255,0.07)", fontSize:11, color:m.tagColor }}>{m.tag}</span>
          </div>
          <span style={{ fontSize:11, color:"#6c7086", background:"#11111b", padding:"2px 8px", borderRadius:4, border:"0.5px solid #313244" }}>VRAM: {m.vram}</span>
        </div>
        <div style={{ fontSize:12.5, color:"#a6adc8", marginTop:5 }}>{m.why}</div>
        <div style={{ fontSize:11.5, color:"#6c7086", marginTop:4, fontFamily:"monospace" }}>↳ {m.where}</div>
      </div>
    ))}

    <H3>Where and how to download</H3>
    <P>All models live on HuggingFace. You need a free account and an access token for gated models (Llama).</P>
    <Code lang="bash">{`# Step 1: Create free account at huggingface.co
# Step 2: Go to huggingface.co/settings/tokens → New token → Read access
# Step 3: Install the HF CLI and login

pip install huggingface_hub
huggingface-cli login
# Paste your token when prompted

# Step 4: For Llama — accept license at:
# huggingface.co/meta-llama/Meta-Llama-3.1-8B-Instruct
# (click "Agree and access repository")

# Step 5: Download model weights
huggingface-cli download mistralai/Mistral-7B-Instruct-v0.3 \\
  --local-dir C:\\llm-work\\models\\mistral-7b \\
  --local-dir-use-symlinks False

# Alternative: use Unsloth's pre-quantized models (faster download, ready to train)
# These are already 4-bit quantized — no conversion needed:
# unsloth/mistral-7b-instruct-v0.3-bnb-4bit   ← 4.1 GB download
# unsloth/llama-3.1-8b-instruct-bnb-4bit       ← 4.7 GB download
# unsloth/phi-4-mini-instruct-bnb-4bit         ← 2.1 GB download`}</Code>

    <Box type="success">For your first fine-tune: use <strong>unsloth/mistral-7b-instruct-v0.3-bnb-4bit</strong> — it's pre-quantized, downloads fast, trains in under an hour on your RTX 5060 Ti, and responds best to new data.</Box>
  </div>
),

vscode: () => (
  <div>
    <H2>VSCode setup — project structure</H2>
    <P>Install VSCode extensions, create the folder structure, and set up your terminal correctly before writing any code.</P>

    <H3>Required VSCode extensions</H3>
    <Code lang="text">{`Install these from the Extensions panel (Ctrl+Shift+X):

1. Python          (Microsoft)     — Python language support
2. Pylance         (Microsoft)     — Type hints, autocomplete
3. Jupyter         (Microsoft)     — Run .ipynb notebooks
4. GitLens                         — Optional but useful
5. Even Better TOML                — Config file support`}</Code>

    <H3>Create project folder</H3>
    <Code lang="powershell">{`# Open PowerShell (Win key → type "powershell")
mkdir C:\\llm-work
cd C:\\llm-work

# Create all subfolders at once
mkdir data, models, outputs, scripts, logs

# Your final structure will look like this:
# C:\\llm-work\\
# ├── venv\\                  ← Python virtual environment
# ├── data\\
# │   ├── train.json         ← your training data
# │   └── validate.py        ← data checker script
# ├── models\\               ← downloaded base models
# ├── outputs\\
# │   ├── adapter\\          ← saved LoRA weights after training
# │   └── gguf\\             ← exported GGUF for Ollama
# ├── scripts\\
# │   ├── train.py           ← main training script
# │   ├── inference.py       ← test your fine-tuned model
# │   └── export_gguf.py     ← convert to GGUF
# └── logs\\                 ← training logs`}</Code>

    <H3>Open project in VSCode</H3>
    <Code lang="powershell">{`# In PowerShell, still inside C:\\llm-work:
code .

# VSCode opens. Now select your Python interpreter:
# Ctrl+Shift+P → "Python: Select Interpreter"
# → Choose the one inside venv\\ (after you create it in Step 3)`}</Code>

    <H3>Configure VSCode terminal to use venv automatically</H3>
    <P>Create a file at <code>.vscode/settings.json</code> inside your project:</P>
    <Code lang="json">{`{
  "python.defaultInterpreterPath": "C:\\\\llm-work\\\\venv\\\\Scripts\\\\python.exe",
  "terminal.integrated.defaultProfile.windows": "PowerShell",
  "terminal.integrated.env.windows": {
    "VIRTUAL_ENV": "C:\\\\llm-work\\\\venv",
    "PATH": "C:\\\\llm-work\\\\venv\\\\Scripts;${env:PATH}"
  },
  "editor.formatOnSave": true,
  "files.autoSave": "onFocusChange"
}`}</Code>

    <Box type="tip">After this, every time you open a new terminal in VSCode (Ctrl+`) it automatically activates your venv. You will see <code>(venv)</code> in the prompt.</Box>
  </div>
),

env: () => (
  <div>
    <H2>Environment setup — RTX 5060 Ti (Blackwell)</H2>
    <Box type="warn">Your RTX 5060 Ti uses Blackwell architecture (sm_120). Standard PyTorch 2.3/2.4 does NOT have CUDA kernels for it. You must follow these exact steps or training will fail or use CPU instead of GPU.</Box>

    <H3>Step 1 — Python 3.11</H3>
    <Code lang="text">{`Download: python.org/downloads/release/python-3119/
→ Windows installer (64-bit)
→ During install: CHECK "Add Python to PATH"
→ CHECK "Install for all users"

Verify in PowerShell:
  python --version    → Python 3.11.9
  pip --version       → pip 24.x`}</Code>

    <H3>Step 2 — CUDA Toolkit 12.6</H3>
    <Code lang="text">{`Download: developer.nvidia.com/cuda-12-6-0-download-archive
→ Windows → x86_64 → 11 → exe (local)  [2.5 GB download]
→ Install with Express settings
→ RESTART COMPUTER after install

Verify:
  nvcc --version      → Cuda compilation tools, release 12.6
  nvidia-smi          → Shows RTX 5060 Ti + Driver 32.0.15.9186`}</Code>

    <H3>Step 3 — Virtual environment</H3>
    <Code lang="powershell">{`cd C:\\llm-work

# Create venv with Python 3.11 specifically
python -m venv venv

# Activate it (run this every time you work)
venv\\Scripts\\activate

# Your prompt changes to:
# (venv) PS C:\\llm-work>`}</Code>

    <H3>Step 4 — PyTorch (Blackwell nightly)</H3>
    <Code lang="powershell">{`# IMPORTANT: Use nightly build for RTX 5060 Ti (Blackwell) support
# Do NOT use: pip install torch  (that's the stable build, no Blackwell)

pip install --pre torch torchvision torchaudio \\
  --index-url https://download.pytorch.org/whl/nightly/cu126

# This downloads ~2.5 GB. Takes 5-10 minutes.

# Verify GPU is found:
python -c "import torch; print('CUDA:', torch.cuda.is_available()); print('GPU:', torch.cuda.get_device_name(0)); print('VRAM:', round(torch.cuda.get_device_properties(0).total_memory/1e9,1), 'GB')"

# Expected output:
# CUDA: True
# GPU: NVIDIA GeForce RTX 5060 Ti
# VRAM: 16.0 GB`}</Code>

    <H3>Step 5 — Core libraries (requirements.txt)</H3>
    <P>Create <code>C:\llm-work\requirements.txt</code> with this content:</P>
    <Code lang="text">{`transformers>=4.44.0
peft>=0.12.0
accelerate>=0.33.0
datasets>=2.21.0
trl>=0.10.0
bitsandbytes>=0.45.0
sentencepiece
protobuf
huggingface_hub
xformers
scipy
einops
wandb`}</Code>

    <Code lang="powershell">{`# Install everything
pip install -r requirements.txt

# Install Unsloth (must be last — from GitHub)
pip install "unsloth @ git+https://github.com/unslothai/unsloth.git"

# Final verification — run this whole block:
python -c "
import torch
from transformers import AutoTokenizer
from peft import get_peft_model
from datasets import load_dataset
import bitsandbytes as bnb
from unsloth import FastLanguageModel
print('=== ALL LIBRARIES OK ===')
print(f'torch: {torch.__version__}')
print(f'CUDA available: {torch.cuda.is_available()}')
print(f'GPU: {torch.cuda.get_device_name(0)}')
"`}</Code>

    <Box type="success">Total setup time: about 45–60 minutes. Do this once. Every new project just needs: <code>venv\Scripts\activate</code> and you're ready.</Box>
  </div>
),

dataset: () => (
  <div>
    <H2>Build your dataset from scratch</H2>
    <P>No data? No problem. You need 200–2000 examples depending on how different you want the model to behave. Here is the exact format and how to generate examples.</P>

    <H3>The Alpaca JSON format (use this)</H3>
    <P>Create <code>C:\llm-work\data\train.json</code> — this is the standard format Unsloth expects:</P>
    <Code lang="json">{`[
  {
    "instruction": "Summarise this customer complaint in one professional sentence.",
    "input": "I ordered item #4421 on March 3rd. It is now March 20th and it hasn't arrived. I called support twice and no one helped me. This is absolutely terrible service.",
    "output": "Customer reports an order placed on March 3rd that remains undelivered after 17 days, with two failed support contacts."
  },
  {
    "instruction": "Write a formal apology email for a delayed shipment.",
    "input": "Order delayed by 2 weeks, customer is frustrated, order number is 4421.",
    "output": "Subject: Important Update Regarding Your Order #4421\\n\\nDear valued customer,\\n\\nWe sincerely apologise for the unacceptable delay with your recent order #4421. We understand this falls well short of the service you expect from us...\\n\\nWe have escalated your case to our fulfilment team and will provide a tracking update within 24 hours. As compensation for this inconvenience, we have applied a 20% discount to your next purchase.\\n\\nSincerely,\\nCustomer Support Team"
  },
  {
    "instruction": "Classify the sentiment of this review.",
    "input": "The product is decent but delivery took forever and the packaging was damaged.",
    "output": "Mixed — positive about product quality, negative about delivery time and packaging condition."
  },
  {
    "instruction": "Convert this casual message to professional English.",
    "input": "hey can u check if that report is done asap pls its kinda urgent",
    "output": "Could you please confirm whether the report has been completed? This is time-sensitive and I would appreciate your earliest response."
  }
]`}</Code>

    <H3>Rules for good data</H3>
    <Code lang="text">{`✓ Every example needs "instruction" and "output"
✓ "input" is optional — use it for variable context (text to summarise, etc.)
✓ Output should be exactly what you want the model to say
✓ Use consistent style across all examples
✓ No typos in the output — the model learns to copy them
✓ Minimum output length: 10 words
✓ Mix short and long outputs

✗ Don't repeat the same instruction with tiny changes
✗ Don't include examples where you aren't sure of the correct output
✗ Don't mix different tasks randomly — cluster by task type`}</Code>

    <H3>validate.py — check your dataset before training</H3>
    <Code lang="python">{`# C:\\llm-work\\data\\validate.py
import json, sys

def validate(path):
    with open(path, encoding="utf-8") as f:
        data = json.load(f)

    errors = []
    for i, ex in enumerate(data):
        if "instruction" not in ex:
            errors.append(f"[{i}] Missing 'instruction'")
        elif len(ex["instruction"].strip()) < 5:
            errors.append(f"[{i}] Instruction too short")

        if "output" not in ex:
            errors.append(f"[{i}] Missing 'output'")
        elif len(ex["output"].strip()) < 10:
            errors.append(f"[{i}] Output too short (< 10 chars)")

    if errors:
        print(f"Found {len(errors)} errors:")
        for e in errors[:20]:
            print(" ", e)
        sys.exit(1)
    else:
        print(f"✓ Dataset valid — {len(data)} examples")
        avg_out = sum(len(ex["output"]) for ex in data) / len(data)
        has_input = sum(1 for ex in data if ex.get("input",""))
        print(f"  Average output length: {avg_out:.0f} chars")
        print(f"  Examples with context input: {has_input}/{len(data)}")

if __name__ == "__main__":
    path = sys.argv[1] if len(sys.argv) > 1 else "train.json"
    validate(path)
`}</Code>

    <Code lang="powershell">{`cd C:\\llm-work\\data
python validate.py train.json
# ✓ Dataset valid — 47 examples`}</Code>

    <H3>How to generate 500+ examples quickly</H3>
    <Code lang="text">{`Method 1 — Use Claude (this chat):
  Copy 5 of your manual examples, then ask:
  "Generate 100 more examples in this exact JSON format.
   Keep the same task type and output style.
   Return only the JSON array, no explanation."
  Paste the output directly into your train.json.

Method 2 — Use a public starter dataset:
  from datasets import load_dataset
  ds = load_dataset("tatsu-lab/alpaca", split="train[:500]")
  ds.to_json("data/train.json")
  # 500 general instruction examples — good warm-start

Method 3 — Generate from your own documents:
  If you have PDFs, emails, FAQ pages:
  → Copy the text
  → Ask Claude: "Create 20 instruction-output pairs from this content in Alpaca JSON format"
  → Add to train.json`}</Code>

    <Box type="tip">For a customer support bot, healthcare assistant, or domain-specific tool — aim for 500 examples minimum. For just changing the model's tone or style, 100–200 well-chosen examples is enough.</Box>
  </div>
),

train: () => (
  <div>
    <H2>Complete fine-tuning script — train.py</H2>
    <P>This is the full, working training script. Every line is explained. Place this at <code>C:\llm-work\scripts\train.py</code></P>

    <H3>The complete train.py</H3>
    <Code lang="python">{`# C:\\llm-work\\scripts\\train.py
# ─────────────────────────────────────────────────────────────────────────────
# Fine-tune Mistral 7B with QLoRA on RTX 5060 Ti 16 GB
# Works with any Unsloth-compatible model — just change MODEL_NAME
# ─────────────────────────────────────────────────────────────────────────────

import torch
from unsloth import FastLanguageModel
from datasets import load_dataset
from trl import SFTTrainer
from transformers import TrainingArguments

# ╔══════════════════════════════════════════════════════════════════╗
# ║                    CONFIGURATION — EDIT HERE                    ║
# ╚══════════════════════════════════════════════════════════════════╝

# MODEL OPTIONS (copy-paste the one you want):
# "unsloth/mistral-7b-instruct-v0.3-bnb-4bit"    ← recommended
# "unsloth/llama-3.1-8b-instruct-bnb-4bit"
# "unsloth/phi-4-mini-instruct-bnb-4bit"
# "unsloth/Phi-4-bnb-4bit"                        ← Phi-4 14B
# "unsloth/qwen2.5-7b-instruct-bnb-4bit"
# "unsloth/gemma-2-9b-it-bnb-4bit"
MODEL_NAME = "unsloth/mistral-7b-instruct-v0.3-bnb-4bit"

DATASET_PATH  = "C:/llm-work/data/train.json"
OUTPUT_DIR    = "C:/llm-work/outputs"
MAX_SEQ_LEN   = 2048    # max tokens per example (reduce to 1024 if OOM)
LORA_RANK     = 16      # 8=fast/small, 16=balanced, 32=high quality
EPOCHS        = 3       # 3 for small dataset, 1-2 for large
BATCH_SIZE    = 4       # reduce to 2 if CUDA out of memory
GRAD_ACCUM    = 4       # effective batch = BATCH_SIZE × GRAD_ACCUM = 16
LEARNING_RATE = 2e-4    # 2e-4 is standard for QLoRA

# ──────────────────────────────────────────────────────────────────
# STEP 1: Load the base model in 4-bit (saves VRAM)
# ──────────────────────────────────────────────────────────────────
print(f"\\n[1/5] Loading model: {MODEL_NAME}")
print(f"      GPU VRAM before: {torch.cuda.memory_allocated()/1e9:.1f} GB used")

model, tokenizer = FastLanguageModel.from_pretrained(
    model_name    = MODEL_NAME,
    max_seq_length= MAX_SEQ_LEN,
    load_in_4bit  = True,        # 4-bit loads ~4-5 GB for 7B model
    dtype         = torch.float16,
)

print(f"      GPU VRAM after:  {torch.cuda.memory_allocated()/1e9:.1f} GB used")

# ──────────────────────────────────────────────────────────────────
# STEP 2: Attach LoRA adapters
# These are the ONLY layers that will be trained (1% of total params)
# ──────────────────────────────────────────────────────────────────
print("\\n[2/5] Attaching LoRA adapters...")

model = FastLanguageModel.get_peft_model(
    model,
    r              = LORA_RANK,
    lora_alpha     = LORA_RANK,   # scaling factor, keep = r
    target_modules = [            # which layers to train
        "q_proj", "k_proj",       # attention query & key
        "v_proj", "o_proj",       # attention value & output
        "gate_proj",              # feedforward network
        "up_proj", "down_proj",   # feedforward network
    ],
    lora_dropout   = 0.05,        # small dropout for regularisation
    bias           = "none",
    use_gradient_checkpointing = "unsloth",  # saves 40% VRAM
    random_state   = 42,
)

# Print how many parameters are actually being trained:
model.print_trainable_parameters()
# Output: trainable params: 83,886,080 || all params: 7,241,748,480
#         trainable%: 1.158%  ← only 1% of weights updated!

# ──────────────────────────────────────────────────────────────────
# STEP 3: Load and format your dataset
# ──────────────────────────────────────────────────────────────────
print(f"\\n[3/5] Loading dataset from: {DATASET_PATH}")

dataset = load_dataset("json", data_files=DATASET_PATH, split="train")
print(f"      Found {len(dataset)} training examples")

# Convert each example to a formatted text string
# The model learns to complete this template
def format_alpaca(example):
    instruction = example["instruction"].strip()
    output      = example["output"].strip()
    context     = example.get("input", "").strip()

    if context:
        text = (
            f"### Instruction:\\n{instruction}\\n\\n"
            f"### Input:\\n{context}\\n\\n"
            f"### Response:\\n{output}"
        )
    else:
        text = (
            f"### Instruction:\\n{instruction}\\n\\n"
            f"### Response:\\n{output}"
        )
    return {"text": text}

dataset = dataset.map(format_alpaca, remove_columns=dataset.column_names)
print(f"      Example formatted text:\\n{dataset[0]['text'][:200]}...")

# ──────────────────────────────────────────────────────────────────
# STEP 4: Configure training
# ──────────────────────────────────────────────────────────────────
print("\\n[4/5] Configuring trainer...")

trainer = SFTTrainer(
    model           = model,
    tokenizer       = tokenizer,
    train_dataset   = dataset,
    dataset_text_field = "text",
    max_seq_length  = MAX_SEQ_LEN,
    dataset_num_proc = 2,
    args = TrainingArguments(
        output_dir                  = OUTPUT_DIR + "/checkpoints",
        num_train_epochs            = EPOCHS,
        per_device_train_batch_size = BATCH_SIZE,
        gradient_accumulation_steps = GRAD_ACCUM,
        learning_rate               = LEARNING_RATE,
        lr_scheduler_type           = "cosine",   # decay learning rate smoothly
        warmup_ratio                = 0.1,        # warmup for 10% of steps
        fp16                        = True,        # float16 training (faster)
        logging_steps               = 10,          # print loss every 10 steps
        save_strategy               = "epoch",     # save after each epoch
        save_total_limit            = 2,           # keep last 2 checkpoints
        report_to                   = "none",      # change to "wandb" if you want charts
        optim                       = "adamw_8bit",# 8-bit optimizer, saves VRAM
        seed                        = 42,
    ),
)

# ──────────────────────────────────────────────────────────────────
# STEP 5: TRAIN!
# ──────────────────────────────────────────────────────────────────
print("\\n[5/5] Starting training...")
print(f"      Model:      {MODEL_NAME}")
print(f"      Dataset:    {len(dataset)} examples")
print(f"      Epochs:     {EPOCHS}")
print(f"      LoRA rank:  {LORA_RANK}")
print(f"      Batch size: {BATCH_SIZE} × {GRAD_ACCUM} = {BATCH_SIZE*GRAD_ACCUM} effective")
print(f"      Max VRAM:   {torch.cuda.get_device_properties(0).total_memory/1e9:.0f} GB available\\n")

trainer_stats = trainer.train()

print("\\n=== TRAINING COMPLETE ===")
print(f"Time taken: {trainer_stats.metrics['train_runtime']:.0f} seconds ({trainer_stats.metrics['train_runtime']/60:.1f} minutes)")
print(f"Final loss: {trainer_stats.metrics['train_loss']:.4f}")

# ──────────────────────────────────────────────────────────────────
# SAVE
# ──────────────────────────────────────────────────────────────────
print("\\nSaving LoRA adapter...")
model.save_pretrained(OUTPUT_DIR + "/adapter")
tokenizer.save_pretrained(OUTPUT_DIR + "/adapter")
print(f"Saved to: {OUTPUT_DIR}/adapter")

print("\\nExporting to GGUF (for Ollama)...")
model.save_pretrained_gguf(
    OUTPUT_DIR + "/gguf",
    tokenizer,
    quantization_method = "q4_k_m"   # best balance of size and quality
)
print(f"GGUF saved to: {OUTPUT_DIR}/gguf")
print("\\n✓ All done!")`}</Code>

    <H3>Run it from VSCode terminal</H3>
    <Code lang="powershell">{`cd C:\\llm-work
venv\\Scripts\\activate
python scripts\\train.py

# You will see:
# [1/5] Loading model...
# [2/5] Attaching LoRA adapters...
# trainable params: 83,886,080 || all params: 7,241,748,480 (1.16%)
# [3/5] Loading dataset... Found 500 examples
# [4/5] Configuring trainer...
# [5/5] Starting training...
#
# Step 10  | loss: 2.4321 | lr: 0.000020
# Step 20  | loss: 1.8932 | lr: 0.000040
# Step 50  | loss: 1.4210 | lr: 0.000180
# Step 100 | loss: 1.0543 | lr: 0.000190
# ...
# === TRAINING COMPLETE ===
# Time taken: 2340 seconds (39.0 minutes)
# Final loss: 0.8732`}</Code>

    <Box type="warn">If you get <strong>CUDA out of memory</strong>: open train.py, change BATCH_SIZE=2 and GRAD_ACCUM=8. Same effective batch size (16), half the VRAM peak.</Box>
    <Box type="tip">Good loss values: Start ~2.0–2.5 → end below 1.0. Below 0.5 means the model may be memorising (overfitting) — add more diverse examples.</Box>
  </div>
),

test: () => (
  <div>
    <H2>Test your fine-tuned model — inference.py</H2>
    <P>After training, always compare your model against the base model with the same prompt. This shows exactly what changed.</P>

    <H3>inference.py — test your adapter</H3>
    <Code lang="python">{`# C:\\llm-work\\scripts\\inference.py
import torch
from unsloth import FastLanguageModel

ADAPTER_PATH = "C:/llm-work/outputs/adapter"
MAX_SEQ_LEN  = 2048

print("Loading fine-tuned model...")
model, tokenizer = FastLanguageModel.from_pretrained(
    model_name     = ADAPTER_PATH,
    max_seq_length = MAX_SEQ_LEN,
    load_in_4bit   = True,
    dtype          = torch.float16,
)
FastLanguageModel.for_inference(model)   # enables 2× faster inference

def ask(instruction, context="", max_new_tokens=300, temperature=0.7):
    if context:
        prompt = f"### Instruction:\\n{instruction}\\n\\n### Input:\\n{context}\\n\\n### Response:\\n"
    else:
        prompt = f"### Instruction:\\n{instruction}\\n\\n### Response:\\n"

    inputs = tokenizer(prompt, return_tensors="pt").to("cuda")

    with torch.no_grad():
        output = model.generate(
            **inputs,
            max_new_tokens = max_new_tokens,
            temperature    = temperature,
            do_sample      = True,
            pad_token_id   = tokenizer.eos_token_id,
        )

    response = tokenizer.decode(output[0], skip_special_tokens=True)
    # Extract only the response part (after "### Response:")
    return response.split("### Response:")[-1].strip()

# ── TEST YOUR MODEL ─────────────────────────────────────────────
print("\\n" + "="*50)
print("TEST 1: Summarise complaint")
print("="*50)
result = ask(
    instruction = "Summarise this customer complaint in one sentence.",
    context     = "My order arrived broken. This is the third time this has happened. I want a refund immediately."
)
print(result)

print("\\n" + "="*50)
print("TEST 2: No context (pure instruction)")
print("="*50)
result = ask("Write a formal apology for a late delivery.")
print(result)

# ── INTERACTIVE CHAT LOOP ───────────────────────────────────────
print("\\n" + "="*50)
print("INTERACTIVE MODE — type your instruction (or 'quit')")
print("="*50)
while True:
    instruction = input("\\nInstruction: ").strip()
    if instruction.lower() in ("quit", "exit", "q"):
        break
    context = input("Context (press Enter to skip): ").strip()
    print("\\nModel response:")
    print(ask(instruction, context))
`}</Code>

    <H3>compare.py — base model vs your fine-tuned model</H3>
    <Code lang="python">{`# C:\\llm-work\\scripts\\compare.py
# Run this to clearly see what your fine-tuning changed
import torch
from unsloth import FastLanguageModel

def load_model(path, is_base=False):
    m, t = FastLanguageModel.from_pretrained(
        model_name=path, max_seq_length=2048,
        load_in_4bit=True, dtype=torch.float16,
    )
    FastLanguageModel.for_inference(m)
    return m, t

def generate(model, tokenizer, instruction, context=""):
    if context:
        prompt = f"### Instruction:\\n{instruction}\\n\\n### Input:\\n{context}\\n\\n### Response:\\n"
    else:
        prompt = f"### Instruction:\\n{instruction}\\n\\n### Response:\\n"
    inputs = tokenizer(prompt, return_tensors="pt").to("cuda")
    with torch.no_grad():
        out = model.generate(**inputs, max_new_tokens=200, temperature=0.7,
                             do_sample=True, pad_token_id=tokenizer.eos_token_id)
    return tokenizer.decode(out[0], skip_special_tokens=True).split("### Response:")[-1].strip()

TEST_CASES = [
    {"instruction": "Summarise this complaint.", "context": "My order is 3 weeks late and nobody has helped me."},
    {"instruction": "Write a professional apology email.", "context": "Customer order delayed by 2 weeks."},
]

print("Loading BASE model...")
base_m, base_t = load_model("unsloth/mistral-7b-instruct-v0.3-bnb-4bit")
print("Loading FINE-TUNED model...")
ft_m, ft_t = load_model("C:/llm-work/outputs/adapter")

for i, tc in enumerate(TEST_CASES, 1):
    print(f"\\n{'='*60}")
    print(f"TEST {i}: {tc['instruction']}")
    print(f"{'='*60}")
    print("BASE MODEL:")
    print(generate(base_m, base_t, tc["instruction"], tc.get("context","")))
    print("\\nFINE-TUNED MODEL:")
    print(generate(ft_m, ft_t, tc["instruction"], tc.get("context","")))
`}</Code>

    <Code lang="powershell">{`python scripts\\inference.py    # test fine-tuned model
python scripts\\compare.py      # compare with base model`}</Code>
    <Box type="success">If your fine-tuned model gives shorter, task-specific, consistent outputs while the base model gives generic answers — your training worked perfectly.</Box>
  </div>
),

export: () => (
  <div>
    <H2>Export and deploy with Ollama</H2>
    <P>After training, export your model to GGUF format so you can run it with Ollama — the same tool you used in Phase 1. One command to load it, one command to chat with it.</P>

    <H3>The GGUF already exists from train.py</H3>
    <P>If you ran train.py, the GGUF is already at <code>C:\llm-work\outputs\gguf\</code>. Skip to "Load into Ollama" below. If you want to re-export at a different quantization:</P>
    <Code lang="python">{`# C:\\llm-work\\scripts\\export_gguf.py
import torch
from unsloth import FastLanguageModel

model, tokenizer = FastLanguageModel.from_pretrained(
    model_name     = "C:/llm-work/outputs/adapter",
    max_seq_length = 2048,
    load_in_4bit   = True,
)

# Export at different quality levels:
# q4_k_m → best balance (recommended)   ~4 GB file
# q5_k_m → better quality               ~5 GB file
# q8_0   → near-original quality        ~8 GB file
# q2_k   → smallest, noticeable loss    ~2.5 GB file

model.save_pretrained_gguf(
    "C:/llm-work/outputs/gguf",
    tokenizer,
    quantization_method = "q4_k_m"
)
print("GGUF saved!")`}</Code>

    <H3>Create a Modelfile for Ollama</H3>
    <P>Create a plain text file called <code>Modelfile</code> (no extension) at <code>C:\llm-work\Modelfile</code>:</P>
    <Code lang="text">{`FROM C:/llm-work/outputs/gguf/model-unsloth.Q4_K_M.gguf

SYSTEM """
You are a helpful, professional assistant trained to handle customer support queries.
You always respond in a formal, concise, and empathetic tone.
You summarise complaints clearly and provide actionable resolutions.
"""

PARAMETER temperature 0.7
PARAMETER top_p 0.9
PARAMETER num_ctx 4096`}</Code>

    <H3>Load into Ollama and chat</H3>
    <Code lang="powershell">{`# Install Ollama if not done: ollama.com
# Then in PowerShell:

# Create your custom model
ollama create my-assistant -f C:\\llm-work\\Modelfile

# Chat with it
ollama run my-assistant
>>> Summarise this complaint: "Order is 3 weeks late, no response from support."
My assistant: Customer reports a significantly delayed order with no communication from support.

>>> /bye    ← exit chat

# List your models
ollama list

# Remove if you want to re-create it
ollama rm my-assistant`}</Code>

    <H3>Use via Python API (for building apps)</H3>
    <Code lang="python">{`# Use your model as an API endpoint
# First: ollama serve    ← starts Ollama server

import requests, json

def chat(message):
    response = requests.post(
        "http://localhost:11434/api/chat",
        json={
            "model": "my-assistant",
            "messages": [{"role": "user", "content": message}],
            "stream": False
        }
    )
    return response.json()["message"]["content"]

# Use it in code
reply = chat("Write a professional email declining a meeting.")
print(reply)

# Or with the official Ollama Python library:
# pip install ollama
import ollama
response = ollama.chat(
    model="my-assistant",
    messages=[{"role": "user", "content": "Summarise this complaint: order is late."}]
)
print(response["message"]["content"])`}</Code>

    <Box type="success">Your fine-tuned model is now running locally, privately, for free — no API costs, no data leaving your machine. It will keep running even without internet.</Box>

    <H3>Full project structure when complete</H3>
    <Code lang="text">{`C:\\llm-work\\
├── venv\\                          ← Python environment
├── data\\
│   ├── train.json                 ← your training data (500+ examples)
│   └── validate.py                ← data validation script
├── models\\                        ← (optional) downloaded model weights
├── outputs\\
│   ├── checkpoints\\               ← saved during training
│   │   ├── checkpoint-epoch-1\\
│   │   └── checkpoint-epoch-3\\
│   ├── adapter\\                   ← your trained LoRA weights (~100 MB)
│   │   ├── adapter_config.json
│   │   ├── adapter_model.safetensors
│   │   └── tokenizer files...
│   └── gguf\\
│       └── model-unsloth.Q4_K_M.gguf   ← ~4 GB final model
├── scripts\\
│   ├── train.py                   ← training script
│   ├── inference.py               ← test your model
│   ├── compare.py                 ← base vs fine-tuned
│   └── export_gguf.py             ← re-export at different quality
├── logs\\                          ← training logs
├── Modelfile                      ← Ollama config
└── requirements.txt               ← Python dependencies`}</Code>
  </div>
),
};

export default function App() {
  const [active, setActive] = useState("model");
  const content = SECTIONS_CONTENT[active];
  return (
    <div style={{ fontFamily:"'JetBrains Mono',Consolas,monospace", background:"#11111b", minHeight:"600px", borderRadius:14, overflow:"hidden", border:"0.5px solid #313244" }}>
      <div style={{ background:"#181825", borderBottom:"0.5px solid #313244", padding:"14px 20px", display:"flex", alignItems:"center", gap:12 }}>
        <div style={{ display:"flex", gap:6 }}>
          {["#f38ba8","#a6e3a1","#fab387"].map((c,i)=><div key={i} style={{width:10,height:10,borderRadius:"50%",background:c}}/>)}
        </div>
        <div style={{ flex:1, textAlign:"center", fontSize:12, color:"#6c7086", letterSpacing:1 }}>
          LOCAL LLM FINE-TUNING · RTX 5060 Ti 16 GB · WINDOWS 11 PRO
        </div>
        <div style={{ fontSize:11, color:"#a6e3a1", padding:"2px 8px", background:"#1a2e1a", border:"0.5px solid #2d5a2d", borderRadius:4 }}>
          Mistral 7B → QLoRA
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"200px 1fr", minHeight:"560px" }}>
        <div style={{ background:"#181825", borderRight:"0.5px solid #313244", padding:"12px 0" }}>
          {SECTIONS.map(s => (
            <button key={s.id} onClick={() => setActive(s.id)}
              style={{ display:"block", width:"100%", textAlign:"left", padding:"10px 16px", background: active===s.id ? "#1e1e2e" : "transparent", border:"none", borderLeft: active===s.id ? "2px solid #89b4fa" : "2px solid transparent", cursor:"pointer", transition:"all 0.12s" }}>
              <div style={{ fontSize:12.5, fontWeight: active===s.id ? 600 : 400, color: active===s.id ? "#cdd6f4" : "#6c7086" }}>
                {s.icon} {s.label}
              </div>
              <div style={{ fontSize:10.5, color: active===s.id ? "#6c7086" : "#45475a", marginTop:1 }}>{s.sub}</div>
            </button>
          ))}
          <div style={{ margin:"16px 12px 8px", fontSize:10, color:"#45475a", borderTop:"0.5px solid #313244", paddingTop:12 }}>
            YOUR SPECS<br/>
            <span style={{color:"#6c7086"}}>RTX 5060 Ti 16 GB<br/>i7-14700K · 16 GB RAM<br/>Windows 11 Pro</span>
          </div>
        </div>

        <div style={{ padding:"20px 24px", overflowY:"auto", maxHeight:600 }}>
          {content && content()}
        </div>
      </div>
    </div>
  );
}
