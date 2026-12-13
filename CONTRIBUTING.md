# 参与黄枫谷

欢迎分享一次游历中遇到的问题，也欢迎提交局部改进。描述问题时，写清从哪个入口出发、沿途按了什么、停在什么地方。镜头或声音问题请尽量附上时间点。

## 开始修改

按 [项目首页](README.md) 安装依赖。请用独立分支，保持每次改动聚焦在一件事。优先检查改动涉及的路径，再执行通用检查。

```sh
npm test
npm run build
```

CI 在 Linux 上安装锁文件指定的依赖，执行单元测试、构建并核对离线文件与静态包。浏览器中的构图、飞行和声音需要另外体验。

## 浏览器验证

构建完成后安装 Playwright 浏览器。下面的测试使用离线文件或本机临时服务。测试静态包时还要能运行 `unzip`。

```sh
npx playwright install chromium webkit
npm run test:home
ENGINE=webkit npm run test:home
npm run test:production
```

| 命令 | 覆盖内容 |
| --- | --- |
| `npm run test:home` | 四个首页入口、横竖屏、自动祭令、图鉴直达、媒体切换与减少动态效果 |
| `npm run test:production` | 解压静态站，核对媒体、署名、穿水幕进茶堂、山腹听泉与回到溪面 |
| `npm run test:browser` | 桌面与触屏模拟下的离线游览、手记与重载恢复 |
| `npm run test:sound` | 解码、实际输出、配乐切换、静音与独立音量保存 |
| `npm run test:boarding` | 接引舟的点选与拖动 |
| `npm run test:tour` | 按实际时间跑完整段自动游览 |

改动镜头时，请给出相同画幅的前后对照，检查横屏和竖屏下的屋脊、牌匾与落点。更新素材时，在 [NOTICE.md](NOTICE.md) 或[声音清单](public/sound/credits.txt) 写明来源和使用条件。请勿提交个人凭据、浏览器存档或未经许可的影视、游戏资源。

## 录制与图册

实机录制另需 FFmpeg 和 Chromium。先用分镜模式检查，再录制全片。完整录制会覆盖对应的本机导出文件。

```sh
npm run record -- --opening --landscape --proof
npm run record -- --opening --landscape
```

- `npm run gallery` 生成 21 张高清照片及独立图册。若已生成高清图册，`test:production` 也会核对这些原图。
- `npm run record -- --landscape` 生成 119 秒游览。配合高清图册，执行 `node tools/prepare-hall.mjs` 可重制仓库内的媒体文件。日常开发可直接使用已提交的 `public/hall/`。
- 要测试独立图册与前后对照页，先生成图册，再用 `node tools/compare.mjs before.jpg after.jpg` 提供两张实际截图，最后运行 `npm run test:extras`。
- 更新中文字体子集、重新导入高程和扫描模型的外部依赖见[素材准备](design/美术与交互.md)。

提交前请检查 `git diff --check`。在 PR 中写下实际验证过的设备、浏览器和操作路径，并注明尚未覆盖的部分。

## 在线版验证

合入 `main` 后，CI 通过才会把 `dist/` 发布到 GitHub Pages。来自拉取请求的改动只构建和测试。修改静态资源时，请一并核对 `tools/pack.mjs` 的公开文件范围。

分享卡片由 `index.html` 的静态标签和 `public/cover-v1.jpg` 提供。更换封面时请更新文件名版本、图片尺寸、替代文字及对应的打包规则。迁移站点时还要同步修改规范网址和图片的绝对地址。`npm test` 会用 `tests/share-card.test.mjs` 核对标签和 JPEG 文件。

执行 `npm run test:pages` 可从新的浏览器环境进入[在线版](https://wuxie888.github.io/huangfeng-valley/)，走完穿云、祭令和入门，再返回首页打开宗门图鉴。可用 `PAGES_URL` 指定本机静态站目录，`ENGINE=webkit` 切换引擎，`PROOFS` 指定截图目录。
