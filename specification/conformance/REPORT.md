# OGOP Core v0.2 semantic conformance report

状态：PASS（模型层；不是生产协议安全认证）

- 显式预期案例：107；ACCEPT：35；拒绝：72。
- Python：107/107 与独立写定的预期一致。
- JavaScript：107/107 与独立写定的预期一致。
- 两个实现的完整输出（包括状态和凭证字段）逐项相同。
- 预期结果由 build_vectors.py 的场景定义给出，没有调用任一实现生成。
- 同一作者编写两种算法，无共享判定代码；不是独立团队安全审计。
- 快照回滚和克隆设备案例按预期 ACCEPT，展示明确的不保证边界。

## 重现

```powershell
& 'C:/ProgramData/Anaconda3/python.exe' specification/conformance/build_vectors.py
& 'C:/ProgramData/Anaconda3/python.exe' specification/conformance/run_conformance.py
```

## 验证边界

输入是已经解析并经过证据/签名适配器验证的模型事实。未执行真实签名、Merkle proof、
链最终性、合约、真实 VM 回滚、硬件 attestation、部署或跨团队互操作测试。
模型不是生产 API；调用方不能自行声明 proof_verified 或 authorized。

## 输入与实现摘要

| 文件 | SHA-256 |
|---|---|
| vectors.json | `23e57ba5a354b308784cd2295db88338148ecb83fd7487604f0c1a291c78beff` |
| model_python.py | `01b3a11880655e67e99c6ef7fafc03f5a321eef9465b9e80326ee3253425c3ef` |
| model_javascript.mjs | `bf549faaea1f958a6684b0a08497e9b093556072f7586fbc75074ee239649e03` |
| build_vectors.py | `b22c7f44767ca4cdf2936ff4cccb124ff15af7896e29da352d172564a2427d4b` |
| run_conformance.py | `1e794b708288de766b5b2be4412fbbde8d5bbed5cf59ccf05a7b3d9d23ddffcd` |
| core-v0.2.md | `9cd9f08c63db86bbce249b16e6e9422c63b19f56819999f22e51fd1bd01ece89` |
