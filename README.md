<p><img src="assets/icon.svg" alt="" width="84"></p>

# MaRticle Design

Design particle effects in the browser, then export them as a web page, a script, a video, a PNG or a sprite sheet. No account, no install, nothing is uploaded. The interface is available in English and Indonesian.

![The editor: effects on the left, live preview in the middle, controls on the right](assets/preview.png)

## How it works

| Step | What goes in | What you do |
|---|---|---|
| **1. Pick** | One of 26 ready-made effects, a random one, a saved one, a `.json` project or a share link | Click to open it, or press `+` to stack it on the current effect |
| **2. Adjust** | Up to 8 layers, each with its own shape, colours, amount, movement and emitter | Move the controls and drag the emitter rings on the canvas. Point at a control to read what it does |
| **3. Export** | The effect on the canvas | Choose a format from the table below |

## What you can export

| Format | You get | Use it for |
|---|---|---|
| Web page | One self-contained `.html` | Opening anywhere, or as the start of a page |
| Script | One `.js` with no dependencies | Adding the effect behind any element of your site |
| Video | `.mp4` or `.webm`, 30 or 60 fps, optional seamless loop | Video editors, social posts, slides |
| PNG | The current frame, up to 4× size, optional transparency | Posters, thumbnails, design tools |
| Sprite sheet | 16, 36 or 64 transparent frames, cropped to the effect, optional seamless loop | Unity, Godot, Unreal, Phaser, CSS |
| Project | `.json` with every layer and setting | Backups, moving to another computer |
| Share link | A URL that contains the whole effect | Sending an editable copy |

The exported page and script contain the same engine as the editor, so they look like the preview. Video needs a browser with WebCodecs, such as a current Chrome, Edge or Safari.

### Using the script on your site

```html
<div data-marticle="campfire" style="height: 400px">Your content</div>
<script src="campfire.js"></script>
```

Or start and control it yourself:

```js
const fx = MaRticle["campfire"]("#hero");
fx.pause(); fx.play(); fx.burst(200); fx.destroy();
```

It pauses while off screen and shows a still frame to visitors who ask for reduced motion.

## Shortcuts

| Key | Action |
|---|---|
| `Space` | Play or pause |
| `R` | Restart |
| `B` | Burst of 200 particles |
| `G` | Show or hide emitter guides |
| `F` | Preview only (`Esc` to return) |
| `Ctrl+Z` / `Ctrl+Y` | Undo or redo |
| `Ctrl+E` | Export |
| Double-click the canvas | Add an emitter |

## Run it locally

Open `index.html`, or serve the folder:

```sh
npx serve .
```

There is no build step.

## Code map

| File | Role |
|---|---|
| `js/engine.js` | Simulation and drawing. Self-contained, because exports embed it |
| `js/presets.js` | Built-in effects, random generator, saved effects |
| `js/strings.js` | Interface text in both languages, and the list of controls |
| `js/export.js` | HTML, script, PNG, sprite sheet, project and link |
| `js/video.js` | Frame-by-frame MP4 and WebM |
| `js/app.js` | The editor |

To add a preset, append an entry to `PRESETS` in `js/presets.js`. A layer only lists settings that differ from `DEFAULTS` in `js/engine.js`. Project files and links made with the first version still open.
