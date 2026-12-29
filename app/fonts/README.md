# Urdu fonts

Self-hosted by `app/[locale]/layout.tsx` (via `next/font/local`) for `/ur` pages only.

| File                                  | Font                                                                            | Use                                      |
| ------------------------------------- | ------------------------------------------------------------------------------- | ---------------------------------------- |
| `noto-naskh-arabic-arabic-var.woff2`  | Noto Naskh Arabic 2.021, variable (wght 400–700), Google Fonts "arabic" subset  | Urdu body and UI text                    |
| `noto-nastaliq-urdu-arabic-var.woff2` | Noto Nastaliq Urdu 3.007, variable (wght 400–700), Google Fonts "arabic" subset | Urdu headings (h1–h3) and display titles |

Both files hold Arabic-script glyphs only, so Latin text and digits on Urdu pages use the site's
Latin fonts.

Copyright 2022 The Noto Project Authors (https://github.com/notofonts/arabic,
https://github.com/notofonts/nastaliq). Licensed under the SIL Open Font License, Version 1.1
(https://openfontlicense.org). The copyright and license notice are also in each file's name table.
