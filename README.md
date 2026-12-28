# 2D 形象模型拓展库 · 模型数据

这是 [Coopanion](https://github.com/Pal-AI-Lab) 的「2D 形象模型拓展库」扩展使用的公开模型数据仓库。

**English** summary: public model catalog and GitHub Releases assets for the `cortico-world-figure-library` Coopanion extension. The extension reads `catalog.json` from the latest GitHub Release and downloads the 2D figure main packs on demand.

## 当前模型目录 / Current catalog

- 扩展默认读取：
  `https://github.com/rszman/cortico-2d-models/releases/latest/download/catalog.json`
- 当前模型：**疯狂米塔 / Crazy Mita**（Q 版 2D，主包 `figure.id = crazy-mita`，版本 `2.3.0`）与 **善良米塔 / Kind Mita**（Q 版 2D，主包 `figure.id = kind-mita`，版本 `1.0.0`）
  - 所属大类：**米塔 / Mita**（`categories/` 定义；新版扩展在左侧栏用大类名分组，下面直接列出同类人物）
  - **疯狂米塔 / Crazy Mita**
    - 服装/形态分支：**伪装 / Disguise**、**圣诞 / Santa**（主包内分支，不是单独下载项）
    - 2.3.0 为当前 2D 分层骨架版本（20 个表情、17 个动作、37 个词，不含挥手）：新增默认开启的鼠标指针视线跟随与轻微头部/颈部跟随，并修复轮廓白线、站立脖子/颈环遮挡、右臂贴图错位与坐姿接缝。站立时刘海、后发、双马尾、眉/眼/口、躯干、裙、腿、鞋和双臂为独立图层，带骨架变形与弹簧物理；坐姿静止使用完整原画坐姿身体并叠加实时头部。主包内包含「伪装 / Disguise」与「圣诞 / Santa」两种形态。基于 Coopanion 0.2.30 测试，建议使用 0.2.30 或更新版本。
    - Coopanion「表情与动作」快捷面板（右侧笑脸按钮，按当前形象词表显示）自「2D 形象模型拓展库」扩展 **0.3.0** 起自动启用；模型2.3.0 为表情 20 / 动作 17：安装并启用扩展、重启 Coopanion 后，在 Coopanion 0.2.30 启动阶段自动安装。自动安装会校验 Coopanion 版本和四个前端文件 SHA-256，并先备份原文件；不匹配时不修改。独立手动补丁 `coopanion-emote-panel-2.0.0.zip` 仍提供，两者都不随 figure 主包分发。
  - **善良米塔 / Kind Mita**
    - 服装/形态分支：**日常 / Everyday**（主包内分支，不是单独下载项，目前只有这一套服装）
    - 11 种表情；正面站姿长发左右各 8 节局部骨骼、中等幅度摆动；每侧手臂有肩、肘、腕 3 节局部骨骼，招手使用专用手绘帧
    - 坐姿、闭眼打盹、3/4 走路与腿部网格；长发的头顶与刘海保留在身体图上，坐姿/打盹/走路使用完整图
  - 主包下载后由「2D 形象模型拓展库」校验 SHA-256 并安装到 Coopanion 的 `figures` 目录
  - 安装后请在 Coopanion 的「装扮」里手动选择形象和分支
  - 形象包本身没有平台专用运行时代码；Linux 用户需使用支持 Windows/Linux 的「2D 形象模型拓展库」0.1.5 或更新版本，macOS 用户需使用支持 macOS 的「2D 形象模型拓展库」0.2.1 或更新版本。表情动作面板自动启用需要扩展 0.3.0；扩展安装包可从 npm、Coopanion 扩展市场或 [GitHub Release v0.3.4](https://github.com/rszman/cortico-world-figure-library/releases/tag/v0.3.4) 获取。
  - 「米塔」大类分组由模型目录与新版扩展共同提供；旧版扩展会忽略新增字段，仍然平铺读取目录
  - 当前目录发布标签：`v2.3.0`

## 目录结构 / Layout

```text
catalog.json              发布用目录（由 tools/build-catalog.mjs 生成）
catalog.schema.json       目录 JSON Schema
release.json              当前 Release 标签、下载基址与目录更新时间
release-assets.json       当前 Release 应上传的资产清单（生成）
categories/               大类定义（例如 mita.json）
sources/                  每个角色一个源配置
packs/                    各 2D 主包 zip
media/                    人物封面与分支预览
tools/build-catalog.mjs   生成 catalog.json 和 release-assets.json
```

## 主包与分支 / Main pack and branches

一个 2D 形象只对应**一个主包**。服装、形态等分支保存在同一主包内，由主包的 `axes` / `presets` 提供；模型目录里的 `branches` 只是让扩展展示和说明这些分支。用户下载一次主包，安装后在 Coopanion 的「装扮」里切换分支。版本号必须随主包内容更新而递增。

## 新增或更新模型 / Adding or updating a model

1. 将主包 zip 放进 `packs/`，将封面和分支预览放进 `media/`。
2. 在 `sources/` 中新增或修改角色 JSON。关键字段：
   - `character.category`：所属大类的 id，必须对应 `categories/` 里的一个文件；可选。`categories/` 中每个文件定义一个大类，例如 `{"id":"mita","name":{"zh":"米塔","en":"Mita"}}`。扩展 0.2.0 起左侧栏按大类标题分组列出人物；旧版扩展会忽略这两个可选字段，仍能正常读取目录。
   - `character.cover`、`character.poster`、`model.figure.pack`、`branch.preview`：相对仓库根目录的路径。`poster` 是可选的介绍页大幅海报，推荐 10:7 比例；不设置时扩展回退到 `cover`。
   - `model.figure.id` / `version`：必须与主包内 `figure.json` 一致。
   - `model.figure.changelog`：按版本保存更新说明；扩展会展示当前版本说明。
   - `model.branches`：列出主包内分支，`axis` / `option` 对应主包的 axes/options。
   - `author` / `source` / `license` / `credits`：每个主包注明作者、来源和授权。
3. 修改 `release.json` 的 `releaseTag` / `baseUrl` / `defaultBranch` / `catalogUpdatedAt`。下载 URL 由发布基址和资产文件名生成。
4. 运行：

   ```powershell
   node tools/build-catalog.mjs
   ```

   会生成 `catalog.json` 和 `release-assets.json`。目录会自动生成 `figure.mirrors`、`coverMirrors`、`previewMirrors`：主地址仍是 GitHub Release 资产，备用地址包括 `ghproxy.net`、jsDelivr 和 raw.githubusercontent.com。下载主包仍会校验 SHA-256。
5. 创建同名 GitHub Release（例如 `v2.3.0`），上传 `release-assets.json` 里列出的全部资产，包括 `catalog.json`、主包 zip 和预览图；如有 `.release/` 下的额外附件也一并上传。
6. 扩展默认读取 `releases/latest/download/catalog.json`；主地址连不上时会尝试备用目录镜像，发布新 Release 后可在扩展里「刷新目录」。扩展版本与模型版本相互独立。

> GitHub 直连在中国网络环境里可能不稳定。备用镜像来自第三方服务；主包下载始终校验 SHA-256，预览图只影响界面展示。扩展 0.1.7 起，已知角色的预览图会优先使用随扩展打包或本地缓存的版本；只有未缓存且网络不可用时才退回文字占位图。

## 表情动作面板与 UI 补丁 / Emote panel and optional UI patch

「2D 形象模型拓展库」扩展 **0.3.0** 起会自动启用表情动作面板：安装并启用扩展、重启 Coopanion 后，在 Coopanion 0.2.30 启动阶段为桌宠前端添加右侧笑脸按钮与「表情 / 动作」面板（按当前形象词表显示；疯狂米塔 2.3.0 为20 / 17）。自动安装在校验 Coopanion 版本和四个前端文件 SHA-256 后才会修改文件，并会先备份原文件；版本或哈希不匹配时不修改。扩展安装包可从 Coopanion 扩展市场、npm 或 [GitHub Release v0.3.4](https://github.com/rszman/cortico-world-figure-library/releases/tag/v0.3.4) 获取。

2.0.0 Release 仍提供独立手动补丁 `coopanion-emote-panel-2.0.0.zip`（Windows，Coopanion 0.2.30，`cortico-world-desktop-pet` 0.2.0），附安装/卸载脚本，按 AGPL-3.0-or-later 分发（上游：Pal-AI-Lab/Coopanion）。它不随 figure 主包分发；不启用扩展也不影响 2.0.0 形象包使用。

**English**: Starting with `cortico-world-figure-library` **0.3.0**, installing and enabling the extension and restarting Coopanion automatically adds the right-side smile button and the two-tab emote/action panel (populated from the active figure vocabulary; Crazy Mita 2.3.0: 20 expressions / 17 actions) during Coopanion 0.2.30 startup. The installer checks the Coopanion version and the four frontend SHA-256 hashes and backs up the originals before changing anything; mismatched versions or files are left untouched. The extension package is available from the Coopanion market, npm, and the [v0.3.4 GitHub Release](https://github.com/rszman/cortico-world-figure-library/releases/tag/v0.3.4).

The v2.0.0 Release still includes the standalone manual patch `coopanion-emote-panel-2.0.0.zip` for Windows (Coopanion 0.2.30, `cortico-world-desktop-pet` 0.2.0) with install/uninstall scripts, distributed under AGPL-3.0-or-later (upstream: Pal-AI-Lab/Coopanion). It is not part of any figure pack; the 2.0.0 figure packs work without enabling the extension.

## 许可证与声明 / Licenses and notices

- 各模型资产的作者、来源和许可由对应内容的 `sources/*.json` 与主包 `figure.json` 注明；主包内也有作者与许可说明。
- 「疯狂米塔」/《MiSide》等角色与作品名称和形象的相关权利归其原权利方所有。本仓库和模型库中的粉丝模型不是官方产品，未获得原权利方认可或授权。
- 请只上传你拥有相应权利或已获许可的模型与美术资源。如权利方要求下架，我们会移除对应资产。
- 本仓库的脚本代码可按 MIT 许可证使用，但该许可不自动适用于 models/人物美术或主包内容。

**English**: the model packages carry their own author, source and license metadata. Character names and designs belong to their original rights holders. Fan models here are unofficial and not endorsed by those rights holders. Tool scripts are MIT-licensed; that license does not automatically cover model art or pack contents.
