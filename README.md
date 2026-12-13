<p align="center">
  <a href="https://wuxie888.github.io/huangfeng-valley/"><img src="docs/entrance.jpg" alt="黄枫谷 · 御剑行。晨光照过太岳群峰，瀑布从峰顶殿宇下流入云海" width="100%"></a>
</p>

<h1 align="center">黄枫谷 · 御剑行</h1>

<p align="center">一枚升仙令，一趟从太岳云海到山中坊市的第一人称御剑之旅。</p>

<p align="center">
  <a href="https://wuxie888.github.io/huangfeng-valley/"><strong>在线入谷</strong></a>　·
  <a href="https://github.com/wuxie888/huangfeng-valley/releases/latest/download/huangfeng-valley.html">下载离线版</a>　·
  <a href="https://github.com/wuxie888/huangfeng-valley/releases/latest/download/into-the-valley.mp4">36 秒实机短片</a>　·
  <a href="docs/guide.md">游山手记</a>　·
  <a href="README.en.md">English</a>
</p>

<p align="center">
  <a href="https://github.com/wuxie888/huangfeng-valley/actions/workflows/ci.yml"><img src="https://github.com/wuxie888/huangfeng-valley/actions/workflows/ci.yml/badge.svg?branch=main" alt="Valley CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/code-MIT-245751" alt="Code license MIT"></a>
  <a href="src/view/render.js"><img src="https://img.shields.io/badge/Three.js-WebGL_2-9a6024" alt="Three.js and WebGL 2"></a>
</p>

## 山门在哪里？

穿过云层，脚下只有一条溪。等手里的升仙令翻过来，水面上亮起金色阵纹，重檐、石阶和赶路的同门才从阵后显现。

这是受忘语《凡人修仙传》启发的非官方同人游览。你可以御剑越过双瀑，也可以落在街上听人声、去书店借《草木图》，再顺着水声找一处藏在瀑布后的茶堂。

<p align="center">
  <a href="https://github.com/wuxie888/huangfeng-valley/releases/latest/download/into-the-valley.mp4"><img src="docs/descent.webp" width="672" alt="入谷实机动图。穿云、沿溪飞行、祭出升仙令，最后显出黄枫山门"></a><br>
  <sub>穿云入谷 · 加速实机节选，点击下载带声音的 1080p 原速短片</sub>
</p>

## 第一次来

直接[在线游览](https://wuxie888.github.io/huangfeng-valley/)，或下载[单文件 HTML](https://github.com/wuxie888/huangfeng-valley/releases/latest/download/huangfeng-valley.html)，用启用了硬件加速和 WebGL 2 的桌面浏览器打开。场景、配乐、图鉴和影片都在文件里，游览时无需联网或登录。首次点击后开启声音。

在线版由 GitHub Pages 托管，GitHub 会[记录访问者的 IP 地址](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)。游戏只在浏览器本地保存入门手记和音量设置，不上传游戏进度。

- **踏入仙途**　点一次，约 7 秒落到溪边，自动祭令。约 28 秒后登上观云台，按空格御剑。想略过穿云可点「跳过」。
- **云游全谷**　沿 140 秒航线飞过山门、药园与坊市。拖动视角或按方向键随时接管。
- **宗门图鉴**　翻看十处风物，选「前往实地」直达。
- **观影留声**　回看 119 秒实机游览，听两首配乐，翻阅 21 张实机照片。

| [![迎仙阶与山门](public/hall/02.webp)](public/hall/02.webp) | [![云海上的接引舟](public/hall/05.webp)](public/hall/05.webp) |
| :---: | :---: |
| **迎仙阶** · 从石阶下抬头看匾额 | **接引舟** · 站上船头随舟越过双瀑 |
| [![百药园引泉](public/hall/11.webp)](public/hall/11.webp) | [![入夜后的坊市](public/hall/18.webp)](public/hall/18.webp) |
| **百药园** · 持令开园，引泉润药 | **坊市** · 暮色里寻一家还亮着灯的书店 |

用 `W A S D` 移动，拖动环顾，`空格` 起飞，`E / Q` 升降，`F` 互动，`N` 看山河图，`Esc` 打开菜单。触屏使用左侧摇杆与右侧视角区。若画面卡顿，先将画质调到「流畅」。[完整按键、乘舟和五枚印的路线 →](docs/guide.md)

## 在本机运行

使用 Node.js 22.12+ 和 npm。运行素材随仓库提供，无需申请 API 密钥。

```sh
git clone https://github.com/wuxie888/huangfeng-valley.git
cd huangfeng-valley
npm ci
npm run dev -- --host 127.0.0.1 --port 5176 --strictPort
```

浏览器打开 [http://127.0.0.1:5176/](http://127.0.0.1:5176/)。另开终端可运行以下命令。构建需系统命令 `zip`，压缩包验证另需 `unzip`。

```sh
npm test
npm run build
```

| 输出 | 用途 |
| --- | --- |
| `dist/` | 通过静态 HTTP 服务访问的站点，入口为 `index.html` |
| `成品/黄枫谷.html` | 可双击打开的离线单文件 |
| `成品/黄枫谷-静态站.zip` | 含完整媒体、许可与署名的静态站压缩包 |

## 这一镜怎么做的

首页远峰和殿宇采用远景绘画，近处的枝叶、仙鹤和峡谷都有独立的三维位置。点击后，同一台相机沿样条曲线下降。抵达溪面时，视角与祭令的第一帧对齐，法阵逐渐显出同一透视下的山门。整段在浏览器中实时渲染。

| 想改什么 | 从这里读起 |
| --- | --- |
| 飞行路线、落地视角和速度 | [相机轨迹](src/world/descent.js) · [移动与碰撞](src/travel.js) · [衔接测试](tests/descent.test.mjs) |
| 云层、阵纹和水面反射 | [穿云着色器](src/view/approach.js) · [渲染流程](src/view/render.js) · [升仙令](src/world/token.js) |
| 门楼、山脉与接引舟 | [山门](src/world/pass.js) · [地形](src/world/terrain.js) · [船体](src/world/barge.js) |
| 人声、风声与配乐的远近 | [场景混音](src/mix.js) · [Web Audio](src/audio.js) · [录音来源](public/sound/credits.txt) |

[美术与交互设计](design/美术与交互.md) · [参与开发、浏览器验证与实机录制](CONTRIBUTING.md)

## 许可

项目原创源码采用 [MIT 许可证](LICENSE)。本作聚焦自由游览与场景互动，建筑布局和游历事件为同人演绎。原著、第三方素材、配乐及美术的权利说明见[素材与署名](NOTICE.md)。
