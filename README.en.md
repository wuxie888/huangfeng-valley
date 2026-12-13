[简体中文](README.md) · [Play in your browser](https://wuxie888.github.io/huangfeng-valley/) · [Download the offline tour](https://github.com/wuxie888/huangfeng-valley/releases/latest/download/huangfeng-valley.html) · [36-second gameplay video](https://github.com/wuxie888/huangfeng-valley/releases/latest/download/into-the-valley.mp4)

# Huangfeng Valley · Flight of the Sword

![A mountain monastery above the clouds at sunrise](docs/entrance.jpg)

You arrive at a stream with a small bronze token. Turn it over and the water gives way to an immense gate. Beyond it, you can fly above the twin falls, step onto a passing ferry, or follow the voices down to the night market.

This is an unofficial first-person xianxia tour inspired by Wang Yu’s *A Record of a Mortal’s Journey to Immortality*. The interface is in Simplified Chinese. All runtime assets are included.

## Start here

[Visit the valley](https://wuxie888.github.io/huangfeng-valley/) or open the [single HTML file](https://github.com/wuxie888/huangfeng-valley/releases/latest/download/huangfeng-valley.html) in a hardware-accelerated desktop browser with WebGL 2. Click once for sound. No account is required. The single file works offline. The web version uses [GitHub Pages, which logs visitor IP addresses](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages). Journal and sound settings stay in your browser.

| On screen | What it does |
| --- | --- |
| 踏入仙途 | Follow the uninterrupted descent to the stream. The seal opens automatically. Press Space at the terrace to fly. |
| 云游全谷 | Take a 140-second guided flight. Drag to take control. |
| 宗门图鉴 | Browse ten destinations. Select 前往实地 to travel there. |
| 观影留声 | Watch the full tour, listen to two scores or browse 21 in-game photographs. |

![Real-time descent and gate reveal, accelerated excerpt](docs/descent.webp)

Move with **WASD**, drag to look, press **Space** to take off, **E / Q** to climb or descend, and **F** to interact or land. **N** opens the map. **Esc** opens the menu. On touchscreens, steer on the left and look around on the right.

## Run from source

Use Node.js 22.12+ and npm. No API keys are required.

```sh
git clone https://github.com/wuxie888/huangfeng-valley.git
cd huangfeng-valley
npm ci
npm run dev -- --host 127.0.0.1 --port 5176 --strictPort
```

Open [localhost](http://127.0.0.1:5176/). Run `npm test` for the unit tests and `npm run build` for a static site in `dist/`, plus a single HTML file and a site archive in `成品/`. The packaging step uses the system `zip` command.

The opening combines a painted distant landscape with 3D cliffs, leaves and birds. The [camera path](src/world/descent.js) meets the first frame of the [gate reveal](src/travel.js) in the same WebGL canvas. [Cloud shading](src/view/approach.js), [audio mixing](src/mix.js) and [scene construction](src/world/valley.js) are separate modules.

[Contributing](CONTRIBUTING.md) · [MIT for original source code](LICENSE) · [Artwork, music, data and attribution](NOTICE.md)
