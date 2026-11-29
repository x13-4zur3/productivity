# Install and update

Choose your platform below. **Productivity 1.1.0** is available for Windows and Linux, with a separate Android test build. You can also open the web app or build a macOS installer. [What’s new in 1.1.0](changes.md#productivity-110)

=== "Windows"

    Productivity supports 64-bit Windows 10 and 11. Python is included. Setup can download Microsoft Edge WebView2 if Windows needs it.

    1. Download [Productivity-Setup-x64.exe](https://github.com/x13-4zur3/productivity/releases/download/v1.1.0/Productivity-Setup-x64.exe).
    2. Run Setup, choose an installation folder, and select a desktop shortcut if you want one.
    3. Open **Productivity** from Start. Create an account, sign in, or choose **Use local data**.

    !!! note "Windows publisher warning"
        If Windows SmartScreen shows a publisher warning, check that your installer came from the official [GitHub release](https://github.com/x13-4zur3/productivity/releases/tag/v1.1.0).

    To update, close Productivity and run the newer installer. To repair the current version, reopen Setup and choose **Update or repair Productivity**. To remove it, choose **Uninstall Productivity** in Setup or uninstall it from **Settings → Apps → Installed apps**. The local database stays in `%LOCALAPPDATA%\Productivity\productivity.sqlite3`.

=== "macOS"

    You can build a disk image for macOS 11 or later on Apple silicon and Intel. Follow [Build the installers](build.md#build-the-installers) to create `Productivity-macOS.dmg`.

    1. Quit Productivity if it is open.
    2. Open the disk image, drag **Productivity** to **Applications**, and eject the image.
    3. Open **Productivity** from Applications.

    Standard local builds are unsigned. For public distribution, follow the [signing and notarization guide](https://github.com/x13-4zur3/productivity/blob/v1.1.0/SIGNING.md).

    To uninstall, close the app and move `Productivity.app` to Trash. Local data stays in `~/Library/Application Support/Productivity/productivity.sqlite3`.

=== "Linux"

    **Debian and Ubuntu package**

    On Debian 12+, Ubuntu 22.04+, or a compatible distribution, download [productivity_1.1.0_all.deb](https://github.com/x13-4zur3/productivity/releases/download/v1.1.0/productivity_1.1.0_all.deb). Install the package and its dependencies from your download folder.

    ```bash title="Shell"
    sudo apt install ./productivity_1.1.0_all.deb
    ```

    Open **Productivity** from the app launcher or run `productivity` from a graphical session. To uninstall the Debian package, run `sudo apt remove productivity`.

    **Portable archive**

    Download [Productivity-Linux.tar.gz](https://github.com/x13-4zur3/productivity/releases/download/v1.1.0/Productivity-Linux.tar.gz). The portable build requires Python 3.10+, Python GObject bindings, GTK 3, and WebKitGTK bindings for API 4.1 or 4.0. Launch it from a graphical session.

    ```bash title="Shell"
    tar -xzf Productivity-Linux.tar.gz
    cd Productivity
    ./productivity
    ```

    Both builds keep local data in `$XDG_DATA_HOME/productivity/productivity.sqlite3`. The default location is `~/.local/share/productivity/productivity.sqlite3`.

=== "Android"

    ### Android 1.1.0 debug APK

    Productivity for Android 1.1.0 (build 3) is a debug APK for testing. It supports Android 7.0 or later on ARM64 and x86-64 devices.

    1. Download [Productivity-Android-1.1.0-debug.apk](https://github.com/x13-4zur3/productivity/releases/download/android-v1.1.0/Productivity-Android-1.1.0-debug.apk) on your device.
    2. Open the APK. If Android prompts you, allow **Install unknown apps** for the browser or file manager you used, then return to the installer.
    3. Tap **Install**, then open **Productivity**. Create an account, sign in, or choose **Use local data**.

    #### Signing key notice

    To update, install a newer APK signed with the same key over the current app. Uninstalling Productivity removes the local workspace from the device.

=== "Web"

    [Open Productivity](https://productivity.app-productivity.workers.dev) and sign in.

    [Install the web app on your device](#web)

## Install the web app { #web }

Open [Productivity in your browser](https://productivity.app-productivity.workers.dev) and sign in with your Productivity account. The Productivity loading screen appears while the hosted service connects.

| Device | How to install |
| --- | --- |
| iPhone or iPad | Open the Cloudflare link in Safari. In the Share menu, choose **Add to Home Screen**, turn on **Open as Web App** if shown, and tap **Add**. |
| Android | Open the link in Chrome. Open the browser menu and choose **Add to Home screen** or **Install** when offered. |
| Desktop | In a supported browser, use the install button in the address bar or the browser menu. |

If you installed the web app using the earlier Render address, add it again from Cloudflare and sign in. Use your existing account to open the same hosted workspace. [Web troubleshooting](troubleshooting.md#the-web-app-is-still-connecting)

## Next steps

[Follow the quickstart](quickstart.md), [use the journal, tasks, and focus timer](use.md), or [set up an account](accounts.md). If the app fails to open, see [Troubleshooting](troubleshooting.md).
