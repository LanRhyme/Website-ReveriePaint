# Plugin License Exception & Policy

ReveriePaint's main application source code is licensed under the **GNU General Public License v3.0 or later** ([LICENSE](https://github.com/LanRhyme/ReveriePaint/blob/main/LICENSE)) with the **ReveriePaint Plugin Exception v1.0** ([LICENSE-PLUGIN-EXCEPTION](https://github.com/LanRhyme/ReveriePaint/blob/main/LICENSE-PLUGIN-EXCEPTION)), and this page sets out the plugin licensing exception, commercial and asset-pack boundaries, security redlines and reserved rules for future official distribution

## Licensing & Exception Terms

### Non-Commercial Code Plugins & Internal Use

- Independently created executable plugins written exclusively against ReveriePaint's official, public, sandboxed Plugin Interfaces (`manifest.json`, QuickJS `host.invoke` Host API, the sandboxed WebView `window.reverie` bridge, declarative `params.json` / `models.json` / Widget Tree DSL schemas, the GLES2 `filter_shader` contract and the `pixel_wasm` wasm3 ABI) are exempt from GPLv3 copyleft
- Independent plugins developed, distributed or used solely for non-commercial purposes may adopt any open-source license (such as MIT or Apache-2.0) or a proprietary license of the author's choice
- Private utility plugins developed and used strictly inside an enterprise or organization without public commercial distribution are not subject to the commercial authorization requirement

### Commercial Code Plugins

- Any commercial proprietary distribution, paid sale, paid subscription or commercial monetization of plugins containing executable code or logic (`script_js`, `filter_shader`, `pixel_wasm`, WebView HTML modules and similar) requires prior written authorization or a separate commercial license from the ReveriePaint copyright holders via the [GitHub repository](https://github.com/LanRhyme/ReveriePaint) or [official website](https://reveriepaint.lanrhyme.top)
- Nothing in this exception restricts rights already granted directly by the GNU GPLv3 (such as distributing source-available plugins under `GPL-3.0-or-later` in full compliance with GPLv3)
- Any written authorization or commercial license granted by the copyright holders of ReveriePaint covers solely ReveriePaint's own copyrightable code and Plugin Interfaces, does not constitute or substitute for permission from copyright holders of third-party GPL or LGPL components (such as Krita), and commercial proprietary plugin developers remain solely responsible for independently evaluating compliance with applicable third-party licenses

### Pure Creative Asset Packs (`resource_pack`)

- A `resource_pack` that contains only non-executable creative data (such as brush presets, color palettes, gradients or patterns, with no scripts, shaders, WASM or other executable code) is an independent creative work and data asset rather than a combined software work of ReveriePaint
- Pure creative asset packs are exempt from GPLv3 copyleft and from commercial plugin authorization, so creators may freely license, distribute and sell them under any terms they choose

### Core Program & Third-Party Boundaries

- Any modification to or work directly based on ReveriePaint's core source code, JNI bridges or the `ReverieCore` native engine remains strictly subject to `GPL-3.0-or-later`, and this exception grants no permission to extract internal host or engine components into proprietary works
- Plugins execute inside host-provided sandboxed interpreters and controlled interfaces without directly linking to Krita or other native libraries
- Third-party open-source components used or bundled by ReveriePaint (including Krita, Qt, EasyTier and others) remain governed by their own respective licenses, and this exception applies solely to ReveriePaint's own copyrightable code and Plugin Interfaces

## Security, Privacy & Compliance

- **Least privilege**: `manifest.json` must truthfully declare required `permissions`, and requesting unused high-risk or sensitive permissions is prohibited
- **Network and privacy transparency**: plugins that use `net.*`, `file.*` or read/export user data must clearly disclose their purpose in documentation, and silent collection or upload of user artwork, file paths or private data is strictly prohibited
- **Sandbox and storage isolation**: plugins must strictly respect the host `store.*`, `workspace.*` and `bus.*` isolation model, and bypassing security checks, path guards or probing and extracting host or engine internals is prohibited
- **No malicious behavior**: crypto-mining, backdoors, corrupting user projects or artwork, bypassing user consent or interfering with host hot paths and stability are strictly prohibited

## Official Distribution & Marketplace Policy

The official plugin marketplace index lives at [ReverieNook/ReveriePaint-Plugins](https://github.com/ReverieNook/ReveriePaint-Plugins) (see [Plugin Marketplace & Distribution](/en/guide/plugin-market) for architecture and submission steps), and listed plugins must meet the following requirements:

1. **Open-source admission**: executable code plugins (`script_js`, `filter_shader`, `pixel_wasm`) must keep their full source code public under a free/open-source license (such as GPL-3.0, MIT or Apache-2.0) and specify `repository` and `license` in `market.json`
2. **Reviewed admission**: closed-source or commercial code plugins must pass official security, privacy and license compliance review, obtain written authorization and be marked `reviewed: true` by maintainers in `market.json`
3. **Pure creative asset packs**: `resource_pack` entries containing only non-executable data such as brushes, palettes, gradients or patterns have no open-source license restriction and may omit `repository` in `market.json`
4. **Metadata, naming and bilingual README**: `manifest.json` `name` should use English or mixed English-Chinese (PR CI requires at least one ASCII letter `[A-Za-z]`), `description` is required (English recommended), and Chinese translations should be provided via `i18n/zh-CN.json` or `market.json`; documentation must be split into English `README.md` and Chinese `README.zh-CN.md` (or provide both `readmeUrl` and `readmeI18n["zh-CN"]` in `market.json`), with `license`, `author`, `permissions` and `downloadUrl` accurately filled in
