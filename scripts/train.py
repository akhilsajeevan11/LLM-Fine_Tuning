# E:\Projects\LLM-FineTuning\scripts\train.py
# Matches the notebook settings exactly — with WSL2 paths
import torch
from unsloth import FastLanguageModel
from datasets import load_dataset
from trl import SFTTrainer
from transformers import TrainingArguments

# ══════════════════════════════════════════════════════════════
#                    CONFIGURATION
# ══════════════════════════════════════════════════════════════

MODEL_NAME    = "/mnt/e/Projects/LLM-FineTuning/models/phi-4-14b"
DATASET_PATH  = "/mnt/e/Projects/LLM-FineTuning/data/train.json"
# OUTPUT_DIR    = "/mnt/e/Projects/LLM-FineTuning/outputs"
OUTPUT_DIR    = "/mnt/e/Projects/LLM-FineTuning/outputs_Lora_16_Epoch_2"
MAX_SEQ_LEN   = 512
# LORA_RANK     = 8
LORA_RANK     = 16
# EPOCHS        = 3
EPOCHS        = 2
BATCH_SIZE    = 1
GRAD_ACCUM    = 8
LEARNING_RATE = 2e-4

print("CUDA available:", torch.cuda.is_available())
print("GPU:", torch.cuda.get_device_name(0))
print("VRAM:", round(torch.cuda.get_device_properties(0).total_memory / 1e9, 1), "GB")
print("PyTorch version:", torch.__version__)
print(f"\nConfiguration:")
print(f"  Model: {MODEL_NAME}")
print(f"  Dataset: {DATASET_PATH}")
print(f"  Effective batch size: {BATCH_SIZE} x {GRAD_ACCUM} = {BATCH_SIZE * GRAD_ACCUM}")
print(f"  Epochs: {EPOCHS}")
print(f"  LoRA rank: {LORA_RANK}")
print(f"  MAX_SEQ_LEN: {MAX_SEQ_LEN}")

# ══════════════════════════════════════════════════════════════
# STEP 1: Load model in 4-bit
# ══════════════════════════════════════════════════════════════
print(f"\n[1/5] Loading model: {MODEL_NAME}")
print(f"      GPU VRAM before: {torch.cuda.memory_allocated()/1e9:.1f} GB used")

model, tokenizer = FastLanguageModel.from_pretrained(
    model_name     = MODEL_NAME,
    max_seq_length = MAX_SEQ_LEN,
    load_in_4bit   = True,
    dtype          = None,
)

print(f"      GPU VRAM after:  {torch.cuda.memory_allocated()/1e9:.1f} GB used")
print("\n Model loaded successfully!")

# ══════════════════════════════════════════════════════════════
# STEP 2: Attach LoRA adapters
# ══════════════════════════════════════════════════════════════
print("\n[2/5] Attaching LoRA adapters...")

model = FastLanguageModel.get_peft_model(
    model,
    r              = LORA_RANK,
    lora_alpha     = LORA_RANK,
    target_modules = [
        "q_proj", "k_proj", "v_proj", "o_proj",
        "gate_proj", "up_proj", "down_proj",
    ],
    lora_dropout   = 0,
    bias           = "none",
    use_gradient_checkpointing = "unsloth",
    random_state   = 42,
)

model.print_trainable_parameters()
print("\n LoRA adapters attached!")

# ══════════════════════════════════════════════════════════════
# STEP 3: Load and format dataset
# ══════════════════════════════════════════════════════════════
print(f"\n[3/5] Loading dataset from: {DATASET_PATH}")

dataset = load_dataset("json", data_files=DATASET_PATH, split="train")
print(f"      Found {len(dataset)} training examples")

def format_alpaca(example):
    instruction = example["instruction"].strip()
    output      = example["output"].strip()
    context     = example.get("input", "").strip()

    if context:
        text = (
            f"### Instruction:\n{instruction}\n\n"
            f"### Input:\n{context}\n\n"
            f"### Response:\n{output}"
        )
    else:
        text = (
            f"### Instruction:\n{instruction}\n\n"
            f"### Response:\n{output}"
        )
    return {"text": text}

dataset = dataset.map(format_alpaca, remove_columns=dataset.column_names)

# Filter out examples that are too long (> MAX_SEQ_LEN tokens)
def filter_long_examples(example):
    tokens = tokenizer(example["text"], truncation=False)
    return len(tokens["input_ids"]) <= MAX_SEQ_LEN

dataset_before = len(dataset)
dataset = dataset.filter(filter_long_examples)
print(f"      Filtered: {dataset_before} → {len(dataset)} examples (removed {dataset_before - len(dataset)} too-long examples)")
print(f"      Sample:\n{dataset[0]['text'][:200]}...")

# ══════════════════════════════════════════════════════════════
# STEP 4: Configure trainer
# ══════════════════════════════════════════════════════════════
print("\n[4/5] Configuring trainer...")

trainer = SFTTrainer(
    model           = model,
    tokenizer       = tokenizer,
    train_dataset   = dataset,
    dataset_text_field = "text",
    max_seq_length  = MAX_SEQ_LEN,
    dataset_num_proc = 2,
    packing         = False,
    args = TrainingArguments(
        output_dir                  = OUTPUT_DIR + "/checkpoints",
        num_train_epochs            = EPOCHS,
        per_device_train_batch_size = BATCH_SIZE,
        gradient_accumulation_steps = GRAD_ACCUM,
        learning_rate               = LEARNING_RATE,
        lr_scheduler_type           = "cosine",
        warmup_steps                = 20,
        bf16                        = True,
        fp16                        = False,
        logging_steps               = 10,
        save_strategy               = "epoch",
        save_total_limit            = 2,
        report_to                   = "none",
        optim                       = "paged_adamw_8bit",
        seed                        = 42,
    ),
)

print("Trainer configured!")
print(f"  Total steps: ~{(len(dataset) * EPOCHS) // (BATCH_SIZE * GRAD_ACCUM)}")
print(f"  VRAM used: {torch.cuda.memory_allocated()/1e9:.1f} GB")

# ══════════════════════════════════════════════════════════════
# STEP 5: TRAIN
# ══════════════════════════════════════════════════════════════
print("\n" + "=" * 50)
print("TRAINING STARTED")
print("=" * 50)
print(f"Model:      Phi-4 14B (4-bit)")
print(f"Dataset:    {len(dataset)} examples")
print(f"Epochs:     {EPOCHS}")
print(f"Batch:      {BATCH_SIZE} x {GRAD_ACCUM} = {BATCH_SIZE*GRAD_ACCUM} effective")
print(f"GPU VRAM:   {torch.cuda.get_device_properties(0).total_memory/1e9:.0f} GB")
print("=" * 50)
print("\nWatch the loss decrease...\n")

trainer_stats = trainer.train()

print("\n" + "=" * 50)
print("TRAINING COMPLETE!")
print("=" * 50)
print(f"Time: {trainer_stats.metrics['train_runtime']:.0f}s ({trainer_stats.metrics['train_runtime']/60:.1f} min)")
print(f"Final loss: {trainer_stats.metrics['train_loss']:.4f}")

# ══════════════════════════════════════════════════════════════
# SAVE
# ══════════════════════════════════════════════════════════════
print("\nSaving LoRA adapter...")
model.save_pretrained(OUTPUT_DIR + "/adapter")
tokenizer.save_pretrained(OUTPUT_DIR + "/adapter")
print(f"\nSaved to: {OUTPUT_DIR}/adapter")
print("Adapter size is only ~100-200 MB (not the full 8 GB model!)")

# # ══════════════════════════════════════════════════════════════
# # INFERENCE TEST
# # ══════════════════════════════════════════════════════════════
# print("\nSwitching to inference mode...")
# FastLanguageModel.for_inference(model)

# def ask(instruction, max_new_tokens=500):
#     prompt = f"### Instruction:\n{instruction}\n\n### Response:\n"
#     inputs = tokenizer(prompt, return_tensors="pt").to("cuda")
#     with torch.no_grad():
#         output = model.generate(
#             **inputs,
#             max_new_tokens = max_new_tokens,
#             temperature    = 0.7,
#             do_sample      = True,
#             pad_token_id   = tokenizer.eos_token_id,
#         )
#     response = tokenizer.decode(output[0], skip_special_tokens=True)
#     return response.split("### Response:")[-1].strip()

# print("\n" + "=" * 50)
# print("TEST: Medical term not in training data")
# print("=" * 50)
# result = ask("Explain the medical term 'Cholangiocarcinoma' in complete detail — etymology, breakdown, meanings, clinical context, and related terms.")
# print(result)

# print("\n\nDone! Your fine-tuned model is saved at:", OUTPUT_DIR + "/adapter")
