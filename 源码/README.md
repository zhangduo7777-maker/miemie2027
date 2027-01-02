# 2027 把自己重新养一遍 · V14.0

## 打包
在源码目录运行 Python 3.10+ 的 python package.py，标准库即可。build.py 生成单文件和使用说明，mobile.py 生成可安装的静态站点。package.py 检查三个压缩包内部文件是否完整。请将源码和验收文件留在开发侧。

## V14 的入口和数据

构建顺序以 build.py 为准。facts14.js 处理事件、实际量、更正、预演与合并。S.facts 每个编号保存一份真实量，任务 log 保存引用和当日快照，rows14 按事件去重。旧日志保留原有成果和权益，新增记录再使用共享编号。flow14.js 处理方案、主线、推荐、拆解、阶段、周调整和收工。world14.js 负责庄园、关系和来信。pages14.js 处理手账排版、隐私海报与绘本导出。final.css 和 final.js 统一五页布局、日期提示、表单退出、手账保存反馈与物品返回。新版照片库为 littleYear14，示例另用 littleYear14sample，离线缓存以 sheep14 加站点范围为前缀。

## 基线模块
* main.js / core.js 控制启动、存储、日期和事件。主存档名为 sheep.2027.v14。旧版本从设置导出 JSON，再在新版恢复，避免覆写旧存档。示例使用 #example 和独立会话。
* village.js / village.css 控制五个场景、桌面和手机布局、习惯多选及互动。页面值 0、2、1、3、4 依次对应营地、探索、养成、手账、小家。world13、lamb13、orchard13 和 icons12 的 WebP 图集已内嵌。无需网络字体或图床。
* world13.js / spring.css 管理场景热点、草莓套装动作、阶段、花园和信箱。links13.js 处理生活记录关联、首次入住和数量防重。path13.js 提供分解建议与计划。journal13.js 提供手账引导、年度回忆与本机存储检查。修改内嵌美术前先查看 pack-art.cjs。
* trail.js 包含建议模板、行动拆分、支线、周节奏和纪念章。garden12.js 包含生活记录、习惯周视图、成长档案和手账时间线。读写均落在同一份存档内。
* start.js / plans.js / year.js 处理引导、目标和行动。ledger.js / bridge.js / rhythm.js 维护每项行动按日期的记录、计量、配额与跨年规则。达标行动发 2 币，金额和阅读本数另算，完成后补实际成果不会重复发币。挑战、花田和阶段进度从现有记录重算。
* book.js / weekly.js / memoir.js / output.js 处理手账、专注、导出图片和备份。device.js 提供本机恢复点及可安装站点的离线状态。照片存在 IndexedDB。备份包含照片，恢复点只保留图片引用。
* home.js / pins.js / keepsakes.js / nest.js 管理房间、穿戴、家具、收支和纪念。illustration.js / puppet.js / frames.js / companion.js 加载整帧小羊动作，原画偏移见 art/registration.json，17 套各 16 帧在 art/motion.json 中。图标许可见 lucide-LICENSE.txt。

## 测试
需要 Node、Playwright 和 Edge。带 wk 的用例需要 Playwright WebKit。构建不需要 Node。

* node test14.cjs 或 node test14.cjs wk 验证核心计量和 F 项，node test-edges14.cjs 验证边界与撤回。
* node test-journey14.cjs 从欢迎页起步，node test-world14.cjs 检查陪伴与成长。后者按同一批模拟行动重放，在截图标题中标注示例。
* node test-layout14.cjs 保存 80 个视口状态，node test-exports14.cjs 实际下载与重开输出文件，node test-year14.cjs 验证全年容量与跨日。
* node test-up14.cjs 使用另备的 V13 基线 HTML 生成模拟旧档。升级测试不需要真实个人档案。仅升级测试需要另外提供旧版页面。
* test12、test13 保留可用断言。变更包括按实际量输入、拆解后选必要条件、确认实际存款、普通文字不再触发心情、撤销及周调整增加确认、版本号 14。

请在源码目录运行，浏览器使用独立测试环境。
* node test13.cjs 检查生活记录同步与撤销、行动准备、首份礼物、纪念印章、信纸和自定义目标。
* node test12.cjs 验证从复盘开始的完整操作、计量、撤销、奖励、日记、计时及窄屏到宽屏。
* node test-upgrade.cjs "V12.0 原始 HTML 绝对路径" 检查备份、恢复和家具拖动。默认按 V12、V14 同级目录查找。
* node test-mobile.cjs 和 node test-mobile.cjs wk 分别用 Edge 与 WebKit 在回环地址测试触控安装资源和离线重载。WebKit 需另装对应浏览器运行环境。
* node shots12.cjs 生成演示截图。

## 一次收尾的复验

node test-final.cjs 和 node test-final.cjs wk 核对五页首屏、临界宽度、补记、误关、撤销与恢复。node test-carry.cjs 使用同级旧 V14.0 文件，在隔离环境创建模拟备份后导入。旧回归按新入口展开管理和更多工具。自动周频率每次按剩余量计算，故 test12 检查默认每周两天、未锁定手动值，另测显式设为三天。

## 手机交付
部署者在独立 HTTPS 路径下放置完整手机部署包（含 media 子目录），保持入口地址稳定，确保 HTML、JS、WebP、JSON、PNG 和 manifest 按正确类型返回。勿将不存在的文件转成首页。无账号、支付或自动同步服务。正式数据只在当前设备的浏览器保存。手机文件预览器可能禁用脚本，正式交付前请在目标手机和目标托管地址验证。切勿将用户 JSON 上传到静态站点。


手机端启动不再等待图集解码。改动原始家具、服饰或小羊图集时，在源码目录用装有 Playwright 和 Edge 的 Node 环境运行 node mobile-art.cjs 再执行 python package.py。常规构建直接使用 art/mobile13.json。不要删除 media 目录，其中的图像和动作文件会参与离线预缓存。

手机部署包首次进入时显示四位验证码页。通过状态按浏览器单独保存，原有手账存档和导出结构不变。入口样式与校验在 entry14.html，单文件使用包保持原有启动方式。运行手机相关测试时，在本地环境变量 ENTRY_CODE 中提供当前验证码，避免写入测试文件。
