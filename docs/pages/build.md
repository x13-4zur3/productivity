# Build from source

To rebuild the published Windows and Linux installers, check out the [`v1.1.0` tag](https://github.com/x13-4zur3/productivity/tree/v1.1.0). Run the desktop commands from the project root.

## Run the desktop app from source

=== "Windows"

    Install Python 3.11+, the WebView2 Runtime, and .NET Framework 4.8 or newer.

    ```powershell title="PowerShell"
    py -3 -m pip install pywebview==6.2.1
    py -3 app.py
    ```

=== "macOS"

    Use Python 3.13.

    ```bash title="Shell"
    python3 -m pip install pywebview==6.2.1
    python3 app.py
    ```

=== "Linux"

    Install the Python GObject, GTK 3, and WebKitGTK dependencies described in [Install and update](install.md). Run from a graphical session.

    ```bash title="Shell"
    /usr/bin/python3 app.py
    ```

## Build the installers

| Target | Build tools | Output in `dist/` |
| --- | --- | --- |
| Windows x64 | Python 3.10+, standard NSIS 3.11+ | `Productivity-Setup-x64.exe` |
| macOS Apple silicon and Intel | Python 3.12+, Go 1.24+ | `Productivity-macOS.dmg` |
| Debian and portable Linux | Python 3.10+, `dpkg-deb` | `productivity_1.1.0_all.deb`, `Productivity-Linux.tar.gz` |

=== "Windows"

    ```powershell title="PowerShell"
    py -3 packaging/windows/build.py
    ```

    If NSIS is installed outside the standard location, pass `--makensis` with the full path to `makensis.exe`.

=== "macOS"

    ```bash title="Shell"
    python3 packaging/build_unix.py macos
    ```

    The macOS build runs on macOS or Linux. Use a Mac for signing and notarization.

=== "Linux"

    ```bash title="Shell"
    python3 packaging/build_unix.py linux
    ```

For a hosted-account build, set the account API’s HTTPS address in `account-service.json` before building. For public distribution, use the [signing guide](https://github.com/x13-4zur3/productivity/blob/v1.1.0/SIGNING.md). [Host the account service](hosting.md) · [GitHub releases](https://github.com/x13-4zur3/productivity/releases)

## Build the Android APK

To build the current `main` branch, open [Build Productivity Android APK](https://github.com/x13-4zur3/productivity/actions/workflows/build-android.yml) in GitHub Actions and select **Run workflow**. Download the debug APK from **Artifacts** when the run succeeds.

To rebuild the published Android 1.1.0 test APK, check out the [`android-v1.1.0` tag](https://github.com/x13-4zur3/productivity/tree/android-v1.1.0). Set up Java 21, Python 3.13, Android SDK Platform 36, and Build Tools 35.0.0. Run the Gradle wrapper from the `android/` directory.

=== "Windows"

    ```powershell title="PowerShell"
    .\gradlew.bat :app:assembleDebug
    ```

=== "macOS or Linux"

    ```bash title="Shell"
    ./gradlew :app:assembleDebug
    ```

The APK is saved to `android/app/build/outputs/apk/debug/app-debug.apk`. Select **Android** in [Install and update](install.md) for installation steps.

## Publish the Windows installer to GitHub Packages

The Windows package is available as `ghcr.io/x13-4zur3/productivity:1.1.0`. People installing Productivity on Windows can download Setup from [Install and update](install.md).

1. Publish the tested `Productivity-Setup-x64.exe` on the [Windows and Linux GitHub release](https://github.com/x13-4zur3/productivity/releases/tag/v1.1.0).
2. Copy the installer’s SHA-256 from the release asset, leaving off the `sha256:` prefix.
3. Run [Publish Productivity Windows package](https://github.com/x13-4zur3/productivity/actions/workflows/publish-windows-package.yml) on `main` and paste the checksum into `installer_sha256`. The workflow verifies the installer and publishes it to the package registry. [Package versions](https://github.com/x13-4zur3/productivity/pkgs/container/productivity)
