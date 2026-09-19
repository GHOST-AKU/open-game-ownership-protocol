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
& 'C:/ProgramData/Anaconda3/python.exe' validation/core-v0.2/build_vectors.py
& 'C:/ProgramData/Anaconda3/python.exe' validation/core-v0.2/run_validation.py
```

## 验证边界

输入是已经解析并经过证据/签名适配器验证的模型事实。未执行真实签名、Merkle proof、
链最终性、合约、真实 VM 回滚、硬件 attestation、部署或跨团队互操作测试。
模型不是生产 API；调用方不能自行声明 proof_verified 或 authorized。

## 输入与实现摘要

| 文件 | SHA-256 |
|---|---|
| vectors.json | `156424b6fc46e7cb0a972b01c33c7863e5cf97519d54eee3d6ec4ff9bc07b8f8` |
| model_python.py | `00df54dd1fcf90139387d2a46232634b1b8b5aa2189127133079682d71fec630` |
| model_javascript.mjs | `b0f446a1a26f54bd02d20926bb41727c16754ca29fdfe9cf7a3b0a548027c312` |
| build_vectors.py | `143ea98146dab863744b4c6b48dc1189ce64a8e116ee559a250b43500fde5cfe` |
| run_validation.py | `caaf9e89f2d2ca90915ff74ada67ab5a81d2afba21b31f8aa448dfaf4f1733f4` |
| core.md | `befb92a4e0a159aeafc0938b6dee49492c05e2b10ef69ea72f09556a201f4cc7` |
