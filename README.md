# Gundam Assemble Battle Builder

An offline, personal reference for the English edition of Gundam Assemble. The December 2026 snapshot includes 116 cards and the 59-page Core Rulebook v1.3.

## Open the app

Download the repository ZIP, extract it and open **index.html** in Chrome or Edge. The file works by itself and can be copied to another device. No server or sign-in is required.

- Choose **My sets** to filter the catalog and suggested Tactics by your collection.
- Select **Full cards** beside Grid and List. On a phone, use the expand icon. Tap an image to zoom or its title for details. The circular arrows flip unit sheets to the artwork.
- Use **+** to build a battle list. Open the list to set squad size, carriers and phases. Verify scenario-specific requirements and card targets before play.
- Use **Keywords** or press **K** for definitions and rulebook page links. Press **/** to search the index.
- Choose **Print** to make an A4 PDF of selected cards. The front-and-back layout includes original PA01 PDF pages for those units. Other pages arrange the published card faces for personal reference.

Saved lists, the current draft, favorites and set selections live in browser storage. Before renaming or moving the file, switching browsers or clearing site data, use **Saved lists → Export backup**. Import the JSON backup on the new device. Keep backups private.

## Development

Edit the template, scripts and styles in `src/`. The local card snapshot, rulebook, PA01 pages, fonts and pdf-lib are bundled at build time. Python 3.9 or newer is sufficient. No network or package installation is needed.

```sh
python build.py
python build.py --check
```

Commit the regenerated index.html with source changes. The check compares the generated file byte for byte with the committed bundle.

## Sources

[Bandai card index](https://global.bandai-hobby.net/en-us/site/gundam-assemble/data/) · [Core Rulebook](https://global.bandai-hobby.net/en-us/site/gundam-assemble/rules-qa/rules/) · [PA01 downloads](https://global.bandai-hobby.net/en-us/site/gundam-assemble/data/enrich-gameplay/)

Unofficial personal project. Game artwork, cards, rules and trademarks belong to their respective rights holders. Check current Bandai guidance before event use or redistribution. Font and pdf-lib license notices are in src/vendor and embedded in the app.
