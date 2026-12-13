# Gundam Assembler v0.05

**[Download the Android APK · v0.05](https://github.com/buchiboom/Gundam-Assemble-Builder/releases/download/v0.05/Gundam-Assembler-v0.05.apk)**

An offline, personal reference for the English edition of Gundam Assemble. The December 2026 snapshot includes 116 cards and the 59-page Core Rulebook v1.3.

## English and Thai

Tap **ไทย** in the header for Thai card effects, Critical text, keyword definitions and rulebook pages. Tap **EN** to switch back. The app remembers the choice locally. Search in either language. Full cards show the translation below each image. In Grid or List, open a card to read its translation.

The Thai text is an unofficial reading aid. Names, keywords, the original images and the downloadable PDF stay in English. In the Thai reader, the original illustrated page follows the translation. Use the English source for rulings. The battle list editor remains in English.

## Open the app

**Android** — Open the downloaded APK on your phone. If you have an earlier version, choose **Update** to keep your saved lists. The Android app opens in portrait and stays upright when you turn your phone. The browser version follows the device orientation. The app requires Android 8.0 or later and a modern Android System WebView. It works offline and requests no internet permission. Version 0.05 has version code 6 and package ID `com.buchiboom.gundamassembler`.

**Browser**

Download the repository ZIP, extract it and open **index.html** in Chrome or Edge. The file works by itself and can be copied to another device. No server or sign-in is required.

- Open **Filters** and choose **Release date · Newest first** or **Release date · Oldest first** in the sort menu. The choice carries across Units, Tactics and Other. Cards with the same Japanese launch date keep their set and card order. Choose **Set order** to return to the default.
- Choose **My sets** to filter the catalog and suggested Tactics by your collection.
- Choose **Details** for small thumbnails with abilities and Critical text. Tap a keyword to read its definition.
- In **Full cards**, choose **50%**, **70%**, **85%** or **Fit width**. Each index (Units, Tactics and Other) remembers its own image size on this device. Fit width is the default. The size setting leaves captions and Thai translations at full size. Tap the card image or title to open the same details panel as Grid view. Tap the image in that panel to zoom. The circular arrows flip unit sheets to the artwork.
- Use **+** to build a battle list. Open the list to set squad size, carriers and phases. Verify scenario-specific requirements and card targets before play.
- Use **Keywords** or press **K** for definitions and rulebook page links. Press **/** to search the index.

The Android app and each browser store data separately. To transfer saved lists, the current draft, favorites and set selections, choose **Saved lists → Export backup** and import that JSON file on the new device. Back up before uninstalling or clearing storage. Keep backups private.

## Development

Edit the template, scripts and styles in `src/`. The local card snapshot, rulebook and fonts are bundled at build time. Python 3.9 or newer is sufficient. No network or package installation is needed.

```sh
python build.py
python build.py --check
```

Commit the regenerated index.html with source changes. The check compares the generated file byte for byte with the committed bundle.

### Android build

Use Windows, PowerShell 7.4+, Python, JDK 17 on PATH with JAVA_HOME set, Android SDK platform 34 and Build Tools 34.0.0. Set ANDROID_HOME or pass the SDK directory with `-Sdk`.

```powershell
./android/build.ps1
```

This rebuilds the web app and packages, aligns and signs a universal APK. The keystore and Windows-protected password remain outside Git under `%LOCALAPPDATA%\GundamAssembler\signing`. Preserve the original key and password for updates. The protected password is tied to the Windows account and machine. Only use `-CreateSigningKey` for a new, independent signing identity. An APK signed with another key cannot update this installation.

## Sources

Japanese launch dates come from Bandai’s product listings for [ST01](https://bandai-hobby.net/item/01_7197/), [DX01](https://bandai-hobby.net/item/01_7198/), [EX01](https://bandai-hobby.net/item/01_7199/), [EX02](https://bandai-hobby.net/item/01_7200/) and [PA01](https://bandai-hobby.net/item/01_7201/).

[Bandai card index](https://global.bandai-hobby.net/en-us/site/gundam-assemble/data/) · [Core Rulebook](https://global.bandai-hobby.net/en-us/site/gundam-assemble/rules-qa/rules/) · [PA01 downloads](https://global.bandai-hobby.net/en-us/site/gundam-assemble/data/enrich-gameplay/)

Unofficial personal project. Game artwork, cards, rules and trademarks belong to their respective rights holders. Check current Bandai guidance before event use or redistribution. Font license notices are in src/vendor and embedded in the app.
