#!/usr/bin/env bash
# Installs what the JavaScript gate needs beyond npm ci: Hugo, the Playwright browser, and the linkblog content.
# The shared gates workflow runs this after the dependency install and before the gates.
set -euo pipefail

HUGO_VERSION=0.164.0
HUGO_SHA256=fea17b8c076f950bb2e9f9486667bdaa29422883888d509d63931c73e8a9b3a4
LINKBLOG_COMMONS=f12f008aed587d7d643db8ec5b787f60474ee96a # same commit pin as main.yml

work="${RUNNER_TEMP:?RUNNER_TEMP is not set; this script runs in CI}"
bin="$work/gate-bin"
mkdir -p "$bin"

curl -fsSL --retry 3 -o "$work/hugo.tgz" \
  "https://github.com/gohugoio/hugo/releases/download/v${HUGO_VERSION}/hugo_extended_${HUGO_VERSION}_Linux-64bit.tar.gz"
echo "${HUGO_SHA256}  $work/hugo.tgz" | sha256sum -c -
tar -xzf "$work/hugo.tgz" -C "$bin" hugo
export PATH="$bin:$PATH"
[ -z "${GITHUB_PATH:-}" ] || echo "$bin" >>"$GITHUB_PATH"

npx playwright install --with-deps chromium

python3 -m venv "$work/linkblog-venv"
# sh-allow: unpinned-install a git dependency has no hash; the commit SHA pins it
"$work/linkblog-venv/bin/pip" install --quiet \
  "git+https://github.com/preston-bernstein/linkblog-commons.git@${LINKBLOG_COMMONS}"
# The e2e tests run `python3 scripts/build-linkblog.py`, so the venv goes first on PATH for the gates.
[ -z "${GITHUB_PATH:-}" ] || echo "$work/linkblog-venv/bin" >>"$GITHUB_PATH"
"$work/linkblog-venv/bin/python" scripts/build-linkblog.py
