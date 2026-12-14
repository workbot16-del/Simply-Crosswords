# Bundled fonts

The 12 letter fonts offered under **Customize → Fonts** ship with the game. Every
family is licensed under the [SIL Open Font License 1.1](https://openfontlicense.org),
which allows free use, embedding and redistribution — the font files travel with
this game, so nothing depends on what the player has installed.

The previous set (Arial, Times New Roman, Courier New, Verdana, Trebuchet MS,
Georgia, Impact, Comic Sans MS, Palatino Linotype, Lucida Console, Garamond,
Tahoma) was removed: those families are proprietary Monotype/Microsoft designs
and only rendered when the operating system happened to supply them.

## Families

| # | Family | File | Style | Replaces |
|---|--------|------|-------|----------|
| 01 | Archivo Black | `archivo-black-latin-400.woff2` | 400 normal | Arial Bold |
| 02 | Libre Baskerville | `libre-baskerville-latin-400.woff2` | 400 normal | Times New Roman |
| 03 | Courier Prime | `courier-prime-latin-400.woff2` | 400 normal | Courier |
| 04 | Inter | `inter-latin-500.woff2` | 500 normal | Verdana |
| 05 | Fira Sans | `fira-sans-latin-400.woff2` | 400 normal | Trebuchet |
| 06 | Lora | `lora-latin-400-italic.woff2` | 400 italic | Georgia Italic |
| 07 | Anton | `anton-latin-400.woff2` | 400 normal | Impact |
| 08 | Patrick Hand | `patrick-hand-latin-400.woff2` | 400 normal | Comic Sans |
| 09 | Alegreya | `alegreya-latin-500.woff2` | 500 normal | Palatino |
| 10 | JetBrains Mono | `jetbrains-mono-latin-400.woff2` | 400 normal | Lucida Console |
| 11 | EB Garamond | `eb-garamond-latin-500.woff2` | 500 normal | Garamond |
| 12 | Source Sans 3 | `source-sans-3-latin-700.woff2` | 700 normal | Tahoma Bold |

Each family has its licence beside it as `OFL-<family>.txt`, downloaded from the
[Google Fonts repository](https://github.com/google/fonts), which is the upstream
for these builds. The latin subset is used, which covers A-Z, a-z and the
punctuation the tiles need.

## Regenerating `css/fonts.css`

[`css/fonts.css`](../../css/fonts.css) embeds each `.woff2` as a base64 data URI.
That is deliberate: browsers treat a `file://` page as an opaque origin and block
`@font-face` requests for sibling font files, so linking the `.woff2` directly
would break the "open `index.html` with no server" promise.

After replacing or adding a file here, run:

```powershell
python tools\build_fonts_css.py
```

The script rewrites `css/fonts.css` from the files above; the family/style/weight
table lives at the top of the script.
