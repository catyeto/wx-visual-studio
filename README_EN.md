# WeChat Visual Studio

[中文说明](./README.md) | **English**

An open-source, VIP-free, local-first visual layout and SVG/HTML poster studio for WeChat Official Accounts. This Chromium Manifest V3 extension runs in Chrome or Edge with no build dependencies and no backend.

## Features

- **Three-column visual editor**: component library, mobile/PC preview canvas, and property panel.
- **Rich-text copy**: copy the whole article or a selected block with inline styles, then paste it directly into the WeChat editor at any cursor position.
- **SVG/HTML/Markdown import**: edit extracted text and image/background slots instead of modifying source code by hand.
- **Horizontal scrolling gallery**: create zero-JavaScript, WeChat-compatible scrolling cards with configurable width, radius, spacing, and hint text.
- **LLM prompt generator**: create structured prompts for Gemini, ChatGPT, Claude, or DeepSeek.
- **WeChat compliance checks**: detect scripts, styles, Base64 images, complex backgrounds, escaped entities, blurry thumbnail URLs, and unsupported external resources.
- **High-resolution image sniffer**: available only on `mp.weixin.qq.com`; extract `/0` URLs and save them to the local gallery.
- **Privacy**: drafts and gallery data stay in the browser. The project does not contain analytics or a backend.

## Installation

Requirements:

- Chrome 109+, Microsoft Edge 109+, or another Chromium browser
- Developer mode enabled
- No Node.js, npm, or build step required

1. Download and unzip the repository.
2. Open `chrome://extensions/` in Chrome or `edge://extensions/` in Edge.
3. Enable **Developer mode**.
4. Click **Load unpacked**.
5. Select the folder that contains `manifest.json`.
6. Pin **WeChat Visual Studio** and open the full-screen studio.

After updating files, click **Reload** in the extension manager and refresh open WeChat pages.

## Usage

### Workbench

![WeChat Visual Studio workbench](./assets/studio-workbench.png)

The workbench has a component library on the left, a mobile/PC preview in the center, and block properties plus image slots on the right.

1. Add title, paragraph, quote, image card, scrolling gallery, custom SVG/HTML, code block, or divider components.
2. Select a block to move, copy, or delete it.
3. Switch the canvas between 390 px phone and 677 px PC widths.
4. Edit text and image properties in the right panel.
5. Run **WeChat Compliance Check** and use **Auto Fix** where available.
6. Click **Copy Entire Article** or **Copy Selected Block**, place the cursor anywhere in the WeChat editor, and press `Ctrl+V` or `Cmd+V`.

### Find and reuse WeChat original images

![WeChat image library context menu](./assets/wechat-image-library.png)

1. Open `mp.weixin.qq.com` and upload or locate an image.
2. Right-click the image or its parent element.
3. Choose **Sniff and Copy High-Resolution URL (/0)** to extract a clean original URL, remove `/300` or `/640` thumbnail suffixes, copy it, and add it to the local gallery.
4. Choose **Open Element Resource Sniffer** when an element contains nested image or background resources.

![Resource sniffer panel](./assets/wechat-resource-panel.png)

The resource panel shows detected thumbnails and URLs. It supports preview, `/0` URL copying, and copying a WeChat-compatible `background-image` declaration.

5. Return to the studio, open **Local Gallery**, and use **Fill Current Block** to replace the selected image.

### Import HTML/SVG/Markdown

1. Click **Import SVG/HTML/MD** and select a local file.
2. Select the imported block.
3. Replace detected `<img>`, SVG `<image>`, or `background-image` resources in the right panel.
4. Edit detected text nodes or elements marked with `data-wx-editable="text"`.
5. Use the source field at the bottom for advanced code adjustments.

### Generate an LLM prompt

1. Open **LLM Prompt Generator**.
2. Enter a topic and choose the aspect ratio, animation type, visual style, and copy.
3. Keep the WeChat compatibility constraints enabled.
4. Copy the generated prompt into Gemini, ChatGPT, Claude, DeepSeek, or another model.
5. Import the generated HTML/SVG or paste it into a custom component.

## Permissions

| Permission | Purpose |
|---|---|
| `storage` | Save drafts and the indexed local gallery in the browser |
| `clipboardWrite` | Copy rich HTML and plain-text fallbacks |
| `contextMenus` | Register WeChat resource menu items |
| `activeTab` / `scripting` | Inject or communicate with the scoped resource sniffer |
| `host_permissions: https://mp.weixin.qq.com/*` | Restrict the resource sniffer to WeChat Official Account pages |

## Troubleshooting

- **Base64 images disappear after import**: upload the image to WeChat and replace it with an `/0` URL.
- **Images remain blurry**: replace `/300` or `/640` thumbnails with `/0` URLs.
- **Scripts or animations stop working**: WeChat filters scripts, styles, and many CSS animations. Use inline styles and SVG SMIL such as `<animate>` and `<animateTransform>`.
- **Composite backgrounds are stripped**: place a gradient inside an SVG `<defs><linearGradient>` and `<rect>` instead of using `linear-gradient(), url(...)`.

## Project Structure

```text
wx-visual-studio/
├── manifest.json
├── background.js
├── content_sniffer.js
├── popup.html
├── popup.js
├── studio.html
├── studio.css
├── studio.js
├── assets/
├── docs/
├── README.md
├── README_EN.md
├── CHANGELOG.md
├── CONTRIBUTING.md
└── LICENSE
```

## Roadmap

See [docs/ROADMAP.md](./docs/ROADMAP.md) for the detailed project roadmap.

## Contributing

Contributions are welcome. Please read [CONTRIBUTING.md](./CONTRIBUTING.md) before opening an issue or pull request.

## License

Released under the [MIT License](./LICENSE).
