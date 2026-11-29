# Quickstart

Set up Productivity and run your first focus session. Check off each step as you go.

<section class="docs-quickstart" aria-label="Quickstart checklist" markdown="block">

<noscript><style>.docs-steps-overview[inert], .docs-step [data-step-done]:disabled { display: none }</style></noscript>
<div class="docs-steps-overview" inert>
  <p data-step-status role="status">0 of 3 steps complete</p>
  <button type="button" data-step-reset disabled>Reset progress</button>
</div>

<details class="docs-step" id="quickstart-open" markdown="block" open>
<summary>1. Open Productivity</summary>

Choose where you want to use the app. If you already have it installed, open it and continue to the next step.

=== "Windows"

    Download the [Windows installer](https://github.com/x13-4zur3/productivity/releases/download/v1.1.0/Productivity-Setup-x64.exe). Run Setup, then open **Productivity** from Start.

=== "macOS"

    [Build the macOS disk image](build.md#build-the-installers). Open it, drag **Productivity** to Applications, and launch the app.

=== "Linux"

    Download the [Debian package](https://github.com/x13-4zur3/productivity/releases/download/v1.1.0/productivity_1.1.0_all.deb). Run these commands from your downloads folder on Debian or Ubuntu.

    ```bash title="Install and open"
    sudo apt install ./productivity_1.1.0_all.deb
    productivity
    ```

=== "Android"

    Follow the [Android APK installation steps](install.md#android-110-debug-apk) and open Productivity.

=== "Web"

    [Open the web app](https://productivity.app-productivity.workers.dev) and sign in. You can [install it on your home screen](install.md#web) from a supported browser.

<button type="button" data-step-done disabled>Mark complete</button>

</details>

<details class="docs-step" id="quickstart-task" markdown="block">
<summary>2. Create a task</summary>

Choose **Use local data** to try the installed app on one device, or sign in to use your hosted workspace. Open **To-do list**, enter a task such as *Plan this week*, and save it. Add a due date to see the task on your calendar.

!!! tip "See the week at a glance"
    Open the [weekly planner](calendar.md) to review tasks and events together.

<button type="button" data-step-done disabled>Mark complete</button>

</details>

<details class="docs-step" id="quickstart-focus" markdown="block">
<summary>3. Run a focus session</summary>

Open the [focus timer](use.md#start-a-focus-session), pick a duration, and start a session.

<button type="button" data-step-done disabled>Mark complete</button>

</details>

</section>

## Next steps

[Use the calendar](calendar.md), [set up account sync](accounts.md), or [build the app from source](build.md).
