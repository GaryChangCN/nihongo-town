# AI 协作与制作记录

## 新情景的复用说明

先阅读项目约定、README 和当前进度。将下面这段中的方括号替换为目标，交给下一次开发会话。

> 为中文母语日语初学者制作原创情景「[名称]」。学习目标是 [可观察的理解行为]。给出玩家看到或听到的线索、能做的动作、犯错的可见后果及修正方式。先用同一套动作构造两个答案不同的订单，证明机械重复不能通关。控制在一分钟左右，首次操作前不弹教程。保留东京便利店与旧存档。列明每个词的稳定 ID、日文、假名、中文、量词、示例和待审项。复用词库与复习规则，补充中文解析。所有素材有来源，可离线运行。交付可玩代码、测试与浏览器实测记录，最后更新进度与限制。

1. 先查 `src/core/words.ts` 的 ID。同词同义沿用 ID，包装、量词和句型可按情景独立定义。新增词时单独指定货架清单，当前便利店只布局两排各四件。
2. 接入 `progress.ts` 的 `reviewOrder` 和 `recordAttempt`。保留每个词的熟练度、接触次数、错单次数和待复习标记。写盘时 progress 已提至顶层，读取兼容旧 game.progress。新课在 `course.ts` 中使用稳定 ID，题目按顺序编号，插题或重排须先迁移旧记录。用 `study.ts` 的 log 接入复习，按情景分开保存未完成的局。
3. 新情景状态机只接收数据和动作，禁止直接调用 DOM、网络、音频或存储。绘制、事件转换和平台接口另写。修改词库后同步检查音频、手册、布局和用例。
4. 运行测试、类型检查、构建。用 ego-browser 分别验证桌面和手机尺寸，至少包含首单、错品、错数量、撤回、复习、结算、重玩、刷新、断网。记录实测尺寸、发现的问题与未验证平台。

## 扩展 A1 课程

先看 [12 站目标](LEARNING_PATH.md)。每节新课在 `a1.ts` 编写日文、中文、提示、假名和必要的独立合成读法。词块用竖线分开。初学者常混的音在 `coach.ts` 说明。每节启蒙或 A1 课必须且只能在 `journey.ts` 的一个站点中出现。课程列表和主线共用 ID，保留旧 ID 和旧题目次序。

每站给出实际目标、表达任务和示例，三套任务各含听音和自主填写。变式要换条件或答案，错题关联本站或已经出现过的基础课。添加语音后重跑生成、检查音素、验证备选答案和干扰词。修改关卡时保留旧版本的题目位置或做显式迁移。`passport.ts` 管理挑战、跨日复测及自评。交互在 `adventure.ts`，像素明信片在 `postcard.ts`。基础题和任务都只落盘作答结果，避免保存个人填写内容。

## 编排小镇故事

`src/core/story.ts` 中的 `scripts` 使用稳定课程 ID 与 1–5 轮实战编号。每站都要完整包含对应课程，五轮顺序不变，第六站用原 `shop` 班次。盖章挑战由 `pathAt` 统一追加。剧情完成度用旧学习记录、游戏局和护照推导。不要再维护一套独立通关计数。新增回应题用 `replies` 指向有独立音频、无拼句词块的原条目。检查每条线索能区分同课所有选项。

更新小麦的前后对话、纪念品及过渡按钮后，运行 `tests/story.test.ts` 和全套检查。以空档从「跟小麦出发」按主按钮走到「点亮樱花节」。另试提示未达标、自由练习抢先完成、实战半途退出、领取纪念品前刷新等情形。保留用户正式试玩档，用另一端口测试。

## 扩充小镇游戏

站号从 0 开始，5 号沿用原便利店。新口令在 `arcade.ts` 对应题组末尾追加，保留站号、题号和动作编号，存档和音频文件名依赖这些顺序。给出自然日文、合成读法、中文、解释、目标动作与相关课内项目。用 `gloss.ts` 补分段读音。对应词有不同读音时增加显式消歧。

先用 `play.ts` 验证正确目标、常见误操作、等价答案、撤回和提示。原题进入本站待练，能定位错误时再关联课内词条，避免误扣别的题。图像从动作记录重画，交互层负责音频和保存。换角色时从目标动作重新生成完成画面，不需要保存玩家声音。扩充后同步更新 `tests/games.test.ts` 的内容数量和边界用例。

生成脚本支持 `--missing` 只补新文件。修改已有口令后需重新合成对应音频。数字 8 连读用「ハチ」，月日连读里的八号用「八日」控制合成器发音。对数字、量词、半价、半点和日期保留音素回归检查。自动检查不能代替母语听审。

## Game-Anything

使用 [HKUDS/Game-Anything](https://github.com/HKUDS/Game-Anything/tree/9f93f939b30b289af933daaad46bc4a3d72512a2) 的点击玩法与 QA 指南。按其思路让相同操作在不同数量要求下产生不同结果，交错后保留篮子让玩家修正。项目内 `scripts/check-ga.mjs` 实际调用 designReading、inputEvidence 和 designCheck 检查固定种子下的四条路线（固定拿饭团、按单选、纠错、全程翻译）。记录的是规则状态，真实浏览器操作另由 ego-browser 完成。未运行上游的 Playwright、全局安装器或发布流程。

本机已在忽略目录准备好可选依赖。新工作区可在根目录运行以下命令获取固定版本，常规开发、测试和打包不需要这一步。

```sh
mkdir -p .local
git init -q .local/game-anything
git -C .local/game-anything remote add origin https://github.com/HKUDS/Game-Anything.git
git -C .local/game-anything config remote.origin.promisor true
git -C .local/game-anything config remote.origin.partialclonefilter blob:none
git -C .local/game-anything fetch --depth=1 --filter=blob:none origin 9f93f939b30b289af933daaad46bc4a3d72512a2
git -C .local/game-anything restore --source=FETCH_HEAD --worktree LICENSE integrations/skills/ga-game-design integrations/skills/ga-qa harness/cli/lib/creation/design-reading.mjs harness/cli/lib/creation/design-check.mjs harness/cli/lib/creation/input-evidence.mjs
npm run check:ga
```

## 内容和素材

- 原创像素画均由项目代码绘制。新游戏使用 180×100 场景与像素道具，猫咪复用本项目角色。制作描述为晴天的东京街角，浅蓝天空、远处东京塔、樱树、列车和电线。中央青绿招牌、条纹遮棚、木质货架，猫咪顾客随答题改变表情。商品采用 40×40 像素网格，突出剪影和包装颜色。未使用外部游戏资产或生成图片，文字调用设备字体。
- 台词与中文解释由 AI 编写。订单保留日文并附罗马字，手册提供假名。便利店整句直接合成，不在助词后固定停顿。838 段本地语音含 15 条假名整行示范、116 条居民交流台词、148 条游戏口令、62 条游戏分词、48 条订单、23 条分词、397 条课程音频、5 条顾客对话、12 条任务语音和 12 条表达范例。16 个商品词复用分词音频，慢听在播放端调速。量词按商品包装配置。商业发行前请日语母语者逐句核对自然度、音调、长音、促音、瓶罐和盒装量词。
- 启蒙与 A1 共 795 个音频文件，署名 **VOICEVOX:四国めたん**（ノーマル，style 2）。平片假名的单音复用相同录音。软件、模型、音源在开发机使用，游戏仅含输出音频。使用与转授权须保留署名、遵守并传递适用条件。见[软件条款](https://voicevox.hiroshiba.jp/term/)、[音声库使用指南](https://zunko.jp/con_ongen_kiyaku.html)、[模型条款](https://github.com/VOICEVOX/voicevox_vvm/tree/0.17.1)及[项目署名](../public/voice/CREDITS.txt)。承接合作或商业发布前复核用途与授权范围。
- 保留的 43 条进阶试听语音由 pyopenjtalk-plus 0.4.1.post11 的 HTS Voice “Mei” 在本机合成，MMDAgent Project Team 发布，© 2009–2013 Nagoya Institute of Technology, Department of Computer Science。随模型提供的[许可原文](../public/voice/Mei.txt)标明 [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)。脚本调整语速、峰值并通过 FFmpeg 编码为 MP3，进度页保留署名。未分发模型。商用前复核模型、合成输出、软件和辞典的条款与署名要求。

新增课程前核对[学习目标](LEARNING_PATH.md)，为每课提供行动目标、3–5 个不重复条目、解释、表达任务和参考例。复用相同商品 ID，新增听力须有文字辅助，跨情景复测换用未展示的组合。课程台词均为项目原创，JF 等资料仅用于分级与工时参考。

### 重制启蒙与 A1 声音

正常开发直接使用仓库 MP3，不需要下载生成工具。本次制作环境为 Apple Silicon、Python 3.12、NumPy 2.5.5、FFmpeg。仅重制时在本地 `.local/vv` 准备下列工具和资源，勿提交模型、词典、虚拟环境。

1. 从 [VOICEVOX Core 0.17.2](https://github.com/VOICEVOX/voicevox_core/releases/tag/0.17.2) 取 macOS arm64 wheel，在该目录下以 `uv venv --python 3.12 env`、`uv pip install --python env/bin/python ./voicevox_core-*.whl numpy==2.5.5` 安装。用同版本下载器的 `--only dict` 将 Open JTalk 词典 v1.11.1 放到默认 `voicevox_core/dict`。
2. 从 [VOICEVOX ONNX Runtime 1.17.3](https://github.com/VOICEVOX/onnxruntime-builder/releases/tag/voicevox_onnxruntime-1.17.3) 取 osx-arm64 包，保留解包目录及 lib 子目录。再从 [VVM 0.17.1](https://github.com/VOICEVOX/voicevox_vvm/releases/tag/0.17.1) 取 `0.vvm`。脚本当前匹配 macOS dylib 路径。
3. 在项目根目录运行以下命令。默认会重制全部启蒙与 A1 语音。`--missing` 只补缺件，`--match` 按文件名正则筛选，修改过的台词要指定重制。合成优先使用正常日文，特殊读法在 `readings` 指定，用 `checks` 把关。审听时对照文案与实际读音，尤其留意数字、助词和多音字。

```sh
.local/vv/env/bin/python scripts/voice.py --audit
.local/vv/env/bin/python scripts/voice.py --kana
.local/vv/env/bin/python scripts/voice.py --sentences
npm run check:voice
npm test
npm run build
```

元音串采用连贯发声，前后各加一拍引导音，合成后只取中间的目标音，平滑音量和收尾。其他行用显式片假名和逐拍时长。调整模型节拍要同步 `src/core/reading.ts`。验收须直接听单音、气球、整行、长短音对和日常对话。能量与停顿检测只能发现部分技术问题。

## 编写居民交流

- 在 `src/core/neighbors.ts` 保持地点位置与角色编号稳定。先定两种都合理的个人选择、居民的两种回应，再给一个具体交流目标。三条回复的首条须符合目标，另两条各配一个能接住其意思的日语反应，界面展示顺序打乱。所有台词用唯一键、规范日文、中文、合成读音和罗马字。合成用的读音可能包含按音写出的助词，不能用作书写范例。
- 用 `friends.ts` 的 `sharedMoment` 读取已有游戏记录，未发生的事不要写成回忆。新口令必须兼容题库目标和防泄题规则，新增约定后检查 `prepareStoryRound` 与 `tests/neighbors.test.ts`。已有题序或分支若改变，先迁移旧存档。
- 生成语音后用 `npm run build` 同时生成网页版和 `双击试玩日语小镇.html`。在测试路径验证文件版，另开独立端口测试网页版，切勿清除用户存档。检查个人选择、答非所问、刷新恢复、换偏好、跨站重逢、慢听与断网。浏览器对本地文件存储的处理可能不同。

## 1.0 候选版维护

- 修改课程、题号、站点、游戏口令、对话或复测题前先对照 [兼容约定](SAVE_COMPATIBILITY.md)。不可直接重新生成 tests/legacy08.json 来消除失败。先用旧档编写预期，再写转换。同一站同时检查网页和小游戏。
- 用 `npm run check:wx` 跑无 DOM 的小游戏包回放。涉及画面和输入时仍需在目标设备测试。主线口令、复测和记录算法只在 core 中维护。新增语音要检查分包和旧音源排除清单，保留授权说明。
- 备选交付使用 `npm run release`。升级包版本时同步更新 package.json、锁文件、交付说明与当前进度。真实 AppID 通过构建进程环境传递，不写源码。勿把玩家存档、个人反馈或密钥放入发布包。
