# Gundam Assembler v0.01

An offline, personal reference for the English edition of Gundam Assemble. The December 2026 snapshot includes 116 cards and the 59-page Core Rulebook v1.3.

## Open the app

**Android** — Download [Gundam Assembler v0.01](releases/Gundam-Assembler-v0.01.apk) and open the APK on an Android device. The app requires Android 8.0 or later and a modern Android System WebView. It works offline and requests no internet permission. Version 0.01 has version code 1 and package ID `com.buchiboom.gundamassembler`.

**Browser**

Download the repository ZIP, extract it and open **index.html** in Chrome or Edge. The file works by itself and can be copied to another device. No server or sign-in is required.

- Choose **My sets** to filter the catalog and suggested Tactics by your collection.
- Select **Full cards** beside Grid and List. On a phone, use the expand icon. Tap the card image or title to open the same details panel as Grid view. Tap the image in that panel to zoom. The circular arrows flip unit sheets to the artwork.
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

[Bandai card index](https://global.bandai-hobby.net/en-us/site/gundam-assemble/data/) · [Core Rulebook](https://global.bandai-hobby.net/en-us/site/gundam-assemble/rules-qa/rules/) · [PA01 downloads](https://global.bandai-hobby.net/en-us/site/gundam-assemble/data/enrich-gameplay/)

Unofficial personal project. Game artwork, cards, rules and trademarks belong to their respective rights holders. Check current Bandai guidance before event use or redistribution. Font license notices are in src/vendor and embedded in the app.
