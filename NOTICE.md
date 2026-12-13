# 黄枫谷 · 素材与署名

本作是受忘语《凡人修仙传》启发的非官方同人游览。地形比例、建筑布局、服饰、山门仪式与游览路线是创作演绎。仓库没有收录小说原文、影视片段、配音或其他游戏的模型。

## 源码与美术

- 项目原创源代码采用 [MIT](LICENSE)。源代码中的地形采样与扫描网格数据按下表单列。第三方库保留各自的许可证，打包时会写入 Three.js、three-mesh-bvh、Lucide 和 Tailwind CSS 的许可文本。
- 首页远景、金色题字、[分享封面](public/cover-v1.jpg)、部分天空、云气、植物和纹样使用 OpenAI 图像工具制作。其余建筑与游览场景主要通过程序搭建。画册和影片均取自项目实机，制作说明见[美术与交互](design/美术与交互.md)。
- 《枫起太岳》和《檐下春声》使用 MusicAPI Sonic v6 按文字描述生成，项目再进行剪辑、均衡和混音。参阅 [MusicAPI 服务条款](https://musicapi.ai/terms)。
- MIT 的授权范围为原创代码。画面、题字、配乐和实机视频随项目提供，用于构建、运行和展示本游览。请分别核对需要单独使用的素材及相关权利。原著名称与世界设定的权利仍归原权利人。

## 第三方素材

| 范围 | 来源与条件 |
| --- | --- |
| 山脉高程数据 | Mapzen Terrain Tiles. Global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey. [数据说明与署名](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)。采用 N30E118 的部分数据，重采样并量化。 |
| 岩壁、屋瓦、草地、器物扫描等 | [Poly Haven · CC0](https://polyhaven.com/license)。材质转为 WebP，网格经减面、量化。逐项来源见[素材表](design/美术与交互.md)。 |
| 五幅馆藏画作 | [大都会艺术博物馆 Open Access](https://www.metmuseum.org/hubs/open-access) 的公版馆藏。馆藏编号为 40133、51409、51742、41488、36166。 |
| 采样与环境声 | Freesound 作者发布的 CC0 实录。详见[录音作者和作品页](public/sound/credits.txt)，包括录制地点、节选和处理说明。 |
| 字体子集 | [Ma Shan Zheng](public/fonts/ofl-ma.txt) 与 [Noto Serif SC](public/fonts/ofl-song.txt) 均附有 SIL Open Font License 1.1。 |

运行 `npm run build` 后，静态站的 `credits.txt` 与单文件 HTML 的末尾注释包含署名和许可文本。

## English

This is an unofficial fan work inspired by Wang Yu’s *A Record of a Mortal’s Journey to Immortality*. The MIT license covers the original source code. It does not convey rights to the underlying fiction, music, artwork, footage, or third-party data. The project includes the media needed to build and experience the tour. See the source links above for individual asset terms.
