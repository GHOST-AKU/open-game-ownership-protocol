# MVP 构建记录：2026-10-18

> 历史记录：以下基线、工作树状态与检查结论只对应文中日期，不代表当前发布状态。最新实现、发行与待验收项见[当前实施状态](current-status.md)。

版本：0.2.0-dev。基线 HEAD：`f1a924078d988309f4f74734bf5868e7fd4b7b6c`，分支 `work`。构建使用未提交工作树，包含此前计划与本轮原型实现；没有提交、推送或正式发布。用户明确授权编译，并要求 Windows。

## 当前证据

- Solidity 0.8.28 编译成功；ActivationRegistry 运行时代码 18,465 字节，TestAsset 1,542 字节。本地 Anvil 1.7.1 部署及初始许可、报价生成成功。
- Linux x86_64 Release 原生模块编译成功，Godot 4.6.3 release 导出成功；源码和导出程序无界面启动均退出 0。
- 初次 Godot 编辑器导入进程退出 134，未确定原因；后续针对性导入退出 0，游戏启动及导出均成功。保留原始日志，不将首次退出解释为已定位缺陷。
- Windows x86_64 Release DLL 交叉编译成功；Godot `Windows MVP` 导出成功，均退出 0。PE 导入表只有 Windows 系统/UCRT DLL，且包含 `ogop_library_init` 导出符号；无需另装 OpenSSL/curl/C++ 运行库。没有可用 Windows 执行环境，Windows 原生启动尚未检查。
- 保存的公开开发链状态在另一个本机端口恢复后，chain ID、genesis hash 与 registry 代码长度匹配。它只包含开发部署与初始化，尚无玩家激活交易。

这次执行的是依赖准备、构建、导出和启动检查；没有添加或运行测试套件，没有视觉检查。真实浏览器钱包签名、设备授权、离线重启、到期、撤销、首购、转售和分配领取仍待联调验收。源码审阅及旧模型案例不替代这些记录。

## 工具与命令

- Node 24.19.0，npm 锁定依赖；`npm ci --ignore-scripts --no-audit --no-fund`。
- `npm run mvp:compile`、`npm run mvp:node`、`npm run mvp:deploy`。
- CMake 3.31.6、Ninja 1.11.1.4、Linux GCC 14.2、Godot 4.6.3。
- Linux：`cmake -S native/activation-core -B native/activation-core/build -G Ninja -DCMAKE_BUILD_TYPE=Release -DGODOTCPP_TARGET=template_release`，然后 `cmake --build native/activation-core/build --parallel 3`（CMake/Ninja 路径在本环境显式指定）。
- Godot：`godot --headless --editor --path games/tetris --import --quit`；`godot --headless --path games/tetris --quit-after 15`；`godot --headless --path games/tetris --export-release "Linux MVP" <输出路径>`；导出程序 `--headless --quit-after 30`。
- Windows 工具链：llvm-mingw 20261006 UCRT x86_64，OpenSSL 3.5.4 静态库，curl 8.16.0 静态库（Schannel），使用同一批固定的 godot-cpp、secp256k1、ethash 和 JSON 源码。
- Windows OpenSSL：`perl Configure mingw64 no-shared no-tests no-apps no-docs --cross-compile-prefix=x86_64-w64-mingw32- --prefix=<依赖目录>`，`make -j3 build_libs`，`make install_dev`。
- Windows curl：Windows CMake toolchain，`BUILD_SHARED_LIBS=OFF`、`BUILD_CURL_EXE=OFF`、`BUILD_TESTING=OFF`、`CURL_USE_SCHANNEL=ON`、`CURL_USE_OPENSSL=OFF`；关闭非必要外部依赖。

## 构建中修正

- 合约只读汇编标注 memory-safe，解决 Solidity Yul 栈限制错误。
- 固定原生依赖静态构建；补入 Godot 构建 profile 所需 OS 类并开启 C++ 异常，完成原生编译。
- 为固定 godot-cpp 绑定补充标准 cstdlib 强制头文件，解决 llvm-mingw 下 realloc/free 未声明的问题。编译仍有一条丢弃 future 返回值的警告，不影响链接。
- Windows 使用小写 `crypt32` 链接名称，使大小写敏感的交叉工具链能找到 DPAPI 系统库。
- 导出后按游戏 EXE 所在目录定位钱包工具和随包 Node，保留源码编辑器运行方式。
- 新增 Linux、Windows 导出 preset；无签名、无加壳、不声明反破解保证。

## 公开开发部署

- 链：仅本机 EVM 31337；无主网费用。
- Registry：`0xe7f1725e7734ce288f8367e1bb143e90bb3f0512`。
- 测试资产：`0x5fbdb2315678afecb367f032d93f642f64180aa3`。
- Genesis：`0xc7583c5fbe6a647ef85788147dae76bfa549dc0670e3fc76c9c6c69ec8022e9c`。
- 使用公开 Anvil 默认账户，不包含用户钱包密钥或用户设备缓存。首购报价有效期七天，届时需开发者更新。

本地节点选择链头的信任边界、sale-only 开发映射和生产规范差异见[本地契约](local-activation-profile.md)。不宣称生产最终性、正式部署或完整 OGOP 兼容认证。

## Windows 交付包

开发运行包：`/workspace/scratch/ogop-mvp-windows-x86_64-0.2.0-dev.zip`。解压后双击 `start.cmd`；手动方式为先 `start-chain.cmd`、再 `start-game.cmd`。请保留完整目录。目标 Windows 10/11 x64，需支持 OpenGL 3.3 的显卡驱动；目前未在 Windows 上实际运行。

包内提供源码输入哈希、二进制哈希、许可证和使用说明；包括公开开发链状态，不含玩家设备缓存。Windows 导出命令：`godot --headless --path games/tetris --export-release "Windows MVP" <输出.exe>`。
