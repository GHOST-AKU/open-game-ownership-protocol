# 游戏进程内授权内核

0.2.0-dev 的 C++17 验证库与 Godot 原生规则通过同一个 GDExtension 在游戏进程内运行。完整启动顺序见[本地 MVP 入口](../../prototype/activation/README.md)，各平台的构建与验收结果见[当前实施状态](../../implementation/current-status.md)。

## 职责

- `crypto.cpp`：严格 JSON、规范整数与对象哈希、secp256k1、设备密钥与用户数据保护。
- `evidence.cpp`：直接访问固定本机节点，校验部署、Cancun header 哈希、账户／storage MPT 包含证明。
- `activation.cpp`：Grant 与 slot／epoch 校验、确定性能力、缓存、RunProof、时钟与取消接纳。
- [authorized_game_session.cpp](../../games/tetris/native/authorized_game_session.cpp)：权威棋盘、玩法与每次更新前的原生授权约束。界面只能获取快照。

Windows 使用当前用户范围 DPAPI；Linux 开发实现使用用户私有目录／0600 文件加缓存签名，没有硬件不可导出保证。对控制主机、复制设备密钥或恢复完整系统快照的攻击不提供防破解承诺。

`embedded_deployment.h` 初始为空，部署工具才生成完整配置。游戏不接受 GDScript 或网页传入的替代 profile／registry／代码哈希。设备私钥不进入管道或网页。

## 构建说明（Windows 本机命令仍未执行）

先完成本地合约部署，再构建模块；顺序不能颠倒。依赖通过 CMake FetchContent 固定到 nlohmann/json 3.11.3、libsecp256k1 0.6.0、ethash 1.1.0 和 godot-cpp 4.5 stable 提交 `e83fd0904c13356ed1d4c3d09f8bb9132bdc6b77`。绑定使用较早 API，目标运行时为 Godot 4.6.x，不使用 4.6 专有 C++ 接口；实际兼容性尚需构建验收。

### Linux x86-64

安装免费的 CMake、C++ 工具链、Python、OpenSSL 和 libcurl 开发包。随后在仓库根目录：

```bash
cmake -S native/activation-core -B native/activation-core/build -DCMAKE_BUILD_TYPE=Debug
cmake --build native/activation-core/build --parallel
```

### Windows x86-64

使用 PowerShell 7 与 Visual Studio C++ 开发工具环境，安装 CMake、Python 和免费的 vcpkg。vcpkg 工作副本路径放入任务专用变量 `OGOP_VCPKG` 后：

```powershell
cmake -S native/activation-core -B native/activation-core/build -DCMAKE_TOOLCHAIN_FILE="$env:OGOP_VCPKG/scripts/buildsystems/vcpkg.cmake" -DVCPKG_TARGET_TRIPLET=x64-windows-static-md
cmake --build native/activation-core/build --config Debug --parallel
```

这些是待执行构建入口，不是已验证的 Windows 构建指令。OpenSSL／curl 的具体版本随本机系统或 vcpkg baseline，须在后续构建证据中记录；尚无完全可复现的原生依赖发行包。

输出为 `games/tetris/bin/ogop_blocks.so` 或 `ogop_blocks.dll`；未导出 EXE。开发库加载后，Godot 4.6.x 导入工程按 F5。没有模块就保持锁定，不用脚本假授权补齐。

## 原生接口与并发

初始化／刷新／准备 Grant／确认登记运行在异步任务。界面只轮询结果；原生内核在网络操作期间不会接受游戏状态推进。取消使用原生请求代数，在最终能力接纳锁内检查；已验证的新撤销事实仍然保存，取消不延长原能力。初始化失败明确拒绝新操作，可在修复环境后重试初始化。

最高已用时间定期保存，正常退出通过 `shutdown()` 刷新并报告写入错误；异常断电、系统快照与主机时间可信度仍有边界。

当前为动态原生扩展。正式发行时静态嵌入 Godot 需要另做引擎模块适配及自定义编辑器／导出模板；没有把 DLL 改名成“静态嵌入”，也尚未完成发行包加固。
