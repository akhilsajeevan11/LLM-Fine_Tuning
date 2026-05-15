# E:\Projects\LLM-FineTuning\scripts\inference.py
# Test your fine-tuned Phi-4 14B medical terminology model
import torch
from unsloth import FastLanguageModel

# ADAPTER_PATH = "/mnt/e/Projects/LLM-FineTuning/outputs/adapter"
ADAPTER_PATH = "/mnt/e/Projects/LLM-FineTuning/outputs_Lora_16_Epoch_2/adapter"
MAX_SEQ_LEN  = 512

# ══════════════════════════════════════════════════════════════
# Load the fine-tuned model
# ══════════════════════════════════════════════════════════════
print("Loading fine-tuned model...")
model, tokenizer = FastLanguageModel.from_pretrained(
    model_name     = ADAPTER_PATH,
    max_seq_length = MAX_SEQ_LEN,
    load_in_4bit   = True,
    dtype          = None,
)
FastLanguageModel.for_inference(model)
print("Model loaded! Ready to answer.\n")

# ══════════════════════════════════════════════════════════════
# Ask function
# ══════════════════════════════════════════════════════════════
def ask(instruction, max_new_tokens=500, temperature=0.1):
    prompt = f"### Instruction:\n{instruction}\n\n### Response:\n"
    inputs = tokenizer(prompt, return_tensors="pt").to("cuda")

    with torch.no_grad():
        output = model.generate(
            **inputs,
            max_new_tokens = max_new_tokens,
            temperature    = temperature,
            do_sample      = True,
            repetition_penalty = 1.3,
            pad_token_id   = tokenizer.eos_token_id,
        )

    response = tokenizer.decode(output[0], skip_special_tokens=True)
    return response.split("### Response:")[-1].strip()

# ══════════════════════════════════════════════════════════════
# Run tests
# ══════════════════════════════════════════════════════════════
test_terms = [
    "Explain the medical term 'Thromboembolism' in complete detail — etymology, breakdown, meanings, clinical context, and related terms.",
    "Explain the medical term 'Osteoporosis' in complete detail — etymology, breakdown, meanings, clinical context, and related terms.",
    "Explain the medical term 'Meningitis' in complete detail — etymology, breakdown, meanings, clinical context, and related terms.",
]

for i, term in enumerate(test_terms, 1):
    print("=" * 60)
    print(f"TEST {i}")
    print("=" * 60)
    result = ask(term)
    print(result)
    print("\n")

# ══════════════════════════════════════════════════════════════
# Interactive mode
# ══════════════════════════════════════════════════════════════
print("=" * 60)
print("INTERACTIVE MODE — type a medical term (or 'quit' to exit)")
print("=" * 60)

while True:
    term = input("\nEnter medical term: ").strip()
    if term.lower() in ("quit", "exit", "q"):
        break
    instruction = f"Explain the medical term '{term}' in complete detail — etymology, breakdown, meanings, clinical context, and related terms."
    print("\n" + ask(instruction))

print("\nDone!")
