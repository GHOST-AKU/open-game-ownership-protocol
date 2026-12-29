# OGOP 本地凭证实验 / Local capability experiment

这是[白皮书](../../../whitepaper/ogop-independent-game-ownership.md)第 6.5 节的复现材料。实验只读[语义向量](../vectors.json)，在内存中运行，无须联网、启动游戏或连接钱包。

Run from the repository root with Python 3.9+ and SQLite 3.38+ with JSON support. No external packages are required.

```powershell
python validation/core-v0.2/offline/experiment.py
```

## 测量方法

[verify.sql](verify.sql) 根据 [Core v0.2 第 7–9 节](../../../specification/core.md)重新实现凭证派生和运行判定。查询同时检查原记录和已知的同历史更新，重算起止时间、刷新时间和凭证正文，再按规范优先级返回结果。[experiment.py](experiment.py) 将[模型输入](../scope.md)映射到 SQL 参数，逐项比较完整输出。两份现有模型均未被导入或执行。预期结果只在查询完成后参与比对。

1. 选取所有操作为 `derive` 和 `run` 的向量。向量中的签名、设备持有证明、链最终性等检查结果均由输入给定。已知撤销、已知转让、转回原持有人、发行方退出、快照回滚和密钥复制均在样本内。
2. 取 `derive` 样本的原记录，固定记录时刻 t = 100 秒、离线期限 W = 24 秒、新证据时效窗口 F = 6 秒。枚举授权剩余期限 G − t = 6…48 秒和送达延迟 d = 0…5 秒，共 258 种输入。更新授权时同步更改模拟登记记录。对每份按规范派生的凭证，分别在截止前一秒和截止时刻执行一次缓存运行判定，要求前者接受、后者拒绝。
3. 设备看不到转让记录，故同一份凭证可与 25 种转让时刻 T = t…t + 24 配对。若 T = t，按同秒内先登记后转让处理。每组共 258 × 25 = 6,450 种组合，统计 max(0, E − T)。该量为相对转让时刻的剩余有效期上界，包含旧证据仍在传输的时间。
4. 对照组只把 SQL 中截止时间的起点从 t 改为 t + d。两组使用相同的证据时效检查。模拟器未推进真实系统时钟。

## 2026-12-29 实测结果

使用 Python 3.9.19、SQLite 3.45.3。派生 7 次接受、25 次拒绝。运行 7 次接受、6 次拒绝。45 个输出与预期一致，另有 516 次缓存运行边界检查通过。

| 起点 | 组合数 | 最大剩余期（秒） | 剩余期大于 W |
|---|---:|---:|---:|
| t | 6,450 | 24 | 0 |
| t + d | 6,450 | 29 | 340 |

可独立核算对照组的计数。令 k = T − t，越界要求 d > k 且 G − t > 24 + k。只有 k = 0…4 时可能发生，组合数依次为 5 × 24、4 × 23、3 × 22、2 × 21、1 × 20，合计 340。

## Scope

The SQL implementation shares the published fixtures with the two reference models and uses separate decision logic. It exercises the decoded, preverified subset for derivation and cached use. It does not verify wire encodings, signatures, blockchain proofs or the state transitions that produced these inputs. The grid is deterministic and measures a deadline relative to transfer, not observed gameplay, network latency or failure probability. No external team has replicated these results as part of this experiment.
