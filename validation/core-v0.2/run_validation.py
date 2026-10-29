"""Run both models against explicit expected outputs and each other."""
import hashlib
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
VECTORS = ROOT / "vectors.json"
cases = json.loads(VECTORS.read_text(encoding="utf-8"))
outputs = {}
for name, command in [("Python", [sys.executable, str(ROOT / "model_python.py"), str(VECTORS)]),
                      ("JavaScript", ["node", str(ROOT / "model_javascript.mjs"), str(VECTORS)])]:
    process = subprocess.run(command, capture_output=True, text=True, encoding="utf-8", check=True)
    outputs[name] = json.loads(process.stdout)
    assert len(outputs[name]) == len(cases), name + " omitted cases"

errors = []
for i, c in enumerate(cases):
    for name, rows in outputs.items():
        row = rows[i]
        if row["id"] != c["id"] or row["output"] != c["expected"]:
            errors.append({"implementation": name, "id": c["id"], "expected": c["expected"], "actual": row["output"]})
if outputs["Python"] != outputs["JavaScript"]:
    errors.append({"cross_implementation": "Outputs differ"})
if errors:
    print(json.dumps(errors, ensure_ascii=False, indent=2))
    sys.exit(1)

digests = {p.name: hashlib.sha256(p.read_bytes()).hexdigest() for p in
           [VECTORS, ROOT / "model_python.py", ROOT / "model_javascript.mjs", ROOT / "build_vectors.py",
            ROOT / "run_validation.py", ROOT.parent.parent / "specification" / "core.md"]}
accepted = sum(c["expected"]["result"] == "ACCEPT" for c in cases)
report = "\n".join([
    "# OGOP Core v0.2 semantic model validation report", "",
    "状态：PASS（模型层；不是生产协议安全认证）", "",
    f"- 显式预期案例：{len(cases)}；ACCEPT：{accepted}；拒绝：{len(cases)-accepted}。",
    f"- Python：{len(cases)}/{len(cases)} 与预先手工写定的预期一致。",
    f"- JavaScript：{len(cases)}/{len(cases)} 与预先手工写定的预期一致。",
    "- 两个实现的完整输出（包括状态和凭证字段）逐项相同。",
    "- 预期结果由 build_vectors.py 的场景定义给出，没有调用任一实现生成。",
    "- 同一作者编写两种算法，无共享判定代码；不是独立团队安全审计。",
    "- 快照回滚和克隆设备案例按预期 ACCEPT，展示明确的不保证边界。", "",
    "## 重现", "",
    "```powershell",
    "python validation/core-v0.2/run_validation.py",
    "```", "",
    "从仓库根目录运行，使用环境中选定的 Python 与 PATH 中的 Node.js。默认核验已提交的 vectors.json，不重生成输入；成功后更新本报告。", "",
    "### 维护步骤：重生成向量（非默认复现步骤）", "",
    "仅在有意修改场景定义时运行以下命令；先保存现有改动，生成后审查输入及人工预期的差异，再单独运行验证。", "",
    "```powershell",
    "python validation/core-v0.2/build_vectors.py",
    "git diff -- validation/core-v0.2/vectors.json",
    "```", "", "## 验证边界", "",
    "输入是已经解析并经过证据/签名适配器验证的模型事实。未执行真实签名、Merkle proof、",
    "链最终性、合约、真实 VM 回滚、硬件 attestation、部署或跨团队互操作测试。",
    "模型不是生产 API；调用方不能自行声明 proof_verified 或 authorized。", "",
    "## 输入与实现摘要", "", "| 文件 | SHA-256 |", "|---|---|",
] + [f"| {name} | `{digest}` |" for name, digest in digests.items()] + [""])
with (ROOT / "report.md").open("w", encoding="utf-8", newline="\n") as output:
    output.write(report)
print(f"PASS: {len(cases)} vectors x 2 models; full output equality; report written")
