# Productivity documentation

Place the `docs/` directory in the root of `x13-4zur3/productivity`. Keep `.readthedocs.yaml` next to it at the repository root.

## Preview locally

From the repository root, run these commands in a Python virtual environment. On Windows, `py -3` can replace `python`.

```sh
python -m pip install -r docs/requirements.txt
python -m mkdocs serve -f docs/mkdocs.yml -a 127.0.0.1:8000
```

Open `http://127.0.0.1:8000/`. Before committing a change, run a strict build. The default output folder is `docs/site/`, which `docs/.gitignore` excludes.

```sh
python -m mkdocs build --strict -f docs/mkdocs.yml
```

## Host it on Read the Docs

1. Commit and push the root `.readthedocs.yaml` and the `docs/` directory to the GitHub repository.
2. Sign in to Read the Docs Community with GitHub and add the `x13-4zur3/productivity` project.
3. If you previously set a custom config path, open **Admin → Settings** and set **Build configuration file** to `.readthedocs.yaml`.
4. In **Versions**, build **latest** and open the completed build's documentation. `latest` follows the default branch. Check the build after pushing the docs update.

Read the Docs detects the root `.readthedocs.yaml` by default. Keep the `docs/` prefixes in its `requirements` and `configuration` values. [Read the Docs configuration reference](https://docs.readthedocs.com/platform/stable/config-file/v2.html)

## Customize the docs

The docs open in Dark mode. Use the appearance menu in the header for Light mode or System mode, which follows your device settings. Your choice is saved in the browser. Press **Ctrl+K**, **Command+K**, or **/** to search pages, change appearance, and copy section links.

The homepage’s glass-ring illustration responds to pointer movement across the hero. It stays still when reduced motion is enabled. The quickstart checklist and appearance preference are saved in the browser.

The early theme script is loaded through `docs/overrides/main.html`. Shared styles and interaction code are configured in `docs/mkdocs.yml`. The bundled Inter and JetBrains Mono fonts and their licenses are in `docs/pages/fonts/`.
