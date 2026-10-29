# OGOP Core v0.2 semantic model validation report

状态：PASS（模型层；不是生产协议安全认证）

- 显式预期案例：112；ACCEPT：35；拒绝：77。
- Python：112/112 与预先手工写定的预期一致。
- JavaScript：112/112 与预先手工写定的预期一致。
- 两个实现的完整输出（包括状态和凭证字段）逐项相同。
- 预期结果由 build_vectors.py 的场景定义给出，没有调用任一实现生成。
- 同一作者编写两种算法，无共享判定代码；不是独立团队安全审计。
- 快照回滚和克隆设备案例按预期 ACCEPT，展示明确的不保证边界。

## 重现

```powershell
python validation/core-v0.2/run_validation.py
```

从仓库根目录运行，使用环境中选定的 Python 与 PATH 中的 Node.js。默认核验已提交的 vectors.json，不重生成输入；成功后更新本报告。

### 维护步骤：重生成向量（非默认复现步骤）

仅在有意修改场景定义时运行以下命令；先保存现有改动，生成后审查输入及人工预期的差异，再单独运行验证。

```powershell
python validation/core-v0.2/build_vectors.py
git diff -- validation/core-v0.2/vectors.json
```

## 验证边界

输入是已经解析并经过证据/签名适配器验证的模型事实。未执行真实签名、Merkle proof、
链最终性、合约、真实 VM 回滚、硬件 attestation、部署或跨团队互操作测试。
模型不是生产 API；调用方不能自行声明 proof_verified 或 authorized。

## 输入与实现摘要

| 文件 | SHA-256 |
|---|---|
| vectors.json | `d6b445d63dae37e68ca47dfcf915212662996194e3ede6e7cbd0bffcdf55cfe8` |
| model_python.py | `ad01bd031d544891c23b9e324869049e6be9929fb7f4d53a719dd76592152bcb` |
| model_javascript.mjs | `c4a79cf6b16de59189db3977c6f89c3f0299493aace28ee822b92b85e4847237` |
| build_vectors.py | `824cfc2f87aabd504b6240571691243a7d518d384fa3ffd8fce49ba6a9b34e8d` |
| run_validation.py | `bbb3a8ef21aa6a9b4ee42cddf628cacf1ded03128e67968dbe082d33e124af09` |
| core.md | `084e41e6b1b511a20d07d38c5f08ad568375d33e178d4dc20a574c9585b9dd5f` |
