#!/bin/sh
# Installs Fluxgate on a Mac with one line in Terminal:
#   curl -fsSL https://fluxgate.tech/client/install-mac.sh | sh
#
# tools/package-mac/installer.mjs writes the version and the checksums of a finished build into the lines marked
# @...@. The script downloads the package for this Mac, compares its SHA-256 with the one written here, checks
# that the app in it is intact, and only then puts it in the place of an older copy. It needs no administrator
# password and touches neither security settings nor the data of the app (~/Library/Application Support).
#
# Everything is in a function that is called in the last line, so a download that breaks off runs nothing.
# The shell of macOS takes a letter outside ASCII right after $name for a part of the name: write ${name} there.
set -eu

fluxgate_install() {
  version='@VERSION@'
  sha_arm64='@SHA256_ARM64@'
  sha_x64='@SHA256_X64@'
  minimum='@MINIMUM_MACOS@'
  base='https://fluxgate.tech/client'
  protocols='=https'
  # For the test (tools/package-mac/qa/install-test.sh): packages from this computer only, another target folder.
  case "${FLUXGATE_INSTALL_TEST_BASE:-}" in
    http://127.0.0.1:*) base=$FLUXGATE_INSTALL_TEST_BASE; protocols='=http' ;;
  esac
  app_name='FluxgateAgent.app'
  binary='Contents/MacOS/FluxgateAgent'

  case "${LANG:-}$(defaults read -g AppleLanguages 2>/dev/null | sed -n 2p)" in *zh*) zh=1 ;; *) zh='' ;; esac
  say() { if [ -n "$zh" ]; then printf '%s\n' "$1"; else printf '%s\n' "$2"; fi; }
  stop() { say "没有装成：$1" "Not installed: $2" >&2; exit 1; }

  [ "$(uname -s)" = Darwin ] || stop '这行命令只用于 Mac 电脑。' 'this command is for Mac computers.'
  [ "$(id -u)" != 0 ] || stop '请不要加 sudo，直接运行。' 'run it without sudo.'
  system=$(sw_vers -productVersion)
  [ "${system%%.*}" -ge "$minimum" ] || stop "你的系统是 macOS ${system}，需要 macOS $minimum 或更新的版本。" "this Mac has macOS $system; macOS $minimum or later is needed."

  # uname says x86_64 in a Terminal that runs under Rosetta; this tells what the Mac is.
  if [ "$(sysctl -n hw.optional.arm64 2>/dev/null || echo 0)" = 1 ]; then arch=arm64 expected=$sha_arm64; else arch=x64 expected=$sha_x64; fi

  target=${FLUXGATE_INSTALL_TEST_DIR:-/Applications}
  if [ ! -w "$target" ] || { [ -e "$target/$app_name" ] && [ ! -w "$target/$app_name" ]; }; then
    target=$HOME/Applications
    mkdir -p "$target"
  fi
  app=$target/$app_name

  running() { ps -axww -o command= | grep -F "$app/$binary" | grep -qvF 'grep -F'; }
  not_while_running() {
    if running; then stop 'Fluxgate 正在运行。请先退出它（按 Command + Q），再运行一次。' 'Fluxgate is running. Quit it (Command + Q) and run this again.'; fi
  }
  not_while_running

  # In the target folder, so that the last step is a rename on the same disk.
  work=$(mktemp -d "$target/.fluxgate-install.XXXXXX")
  old=''
  finish() {
    # Broken off between the two renames: the older copy goes back.
    if [ -n "$old" ] && [ -e "$old" ] && [ ! -e "$app" ]; then mv "$old" "$app"; fi
    rm -rf "$work" 2>/dev/null || true
  }
  trap finish EXIT
  trap 'exit 130' INT TERM HUP

  file="Fluxgate-$version-mac-$arch.zip"
  say "正在下载 Fluxgate ${version}……" "Downloading Fluxgate ${version}…"
  curl --fail --location --proto "$protocols" --proto-redir "$protocols" --retry 3 --connect-timeout 20 --speed-limit 1000 --speed-time 60 --progress-bar --output "$work/$file" "$base/$file" \
    || stop '下载失败，请检查网络后再运行一次。' 'the download failed. Check the network and run it again.'

  actual=$(shasum -a 256 "$work/$file" | cut -d ' ' -f 1)
  [ "$actual" = "$expected" ] || stop '下载的文件不完整或被改动过，已经删除。请再运行一次；如果还是这样，请联系客服。' 'the file is incomplete or was changed, and has been deleted. Run it again; if this stays, contact support.'

  say '正在安装……' 'Installing…'
  mkdir "$work/new"
  ditto -x -k "$work/$file" "$work/new" || stop '解压失败，可能是磁盘空间不够。' 'unpacking failed; the disk may be full.'
  codesign --verify --deep --strict "$work/new/$app_name" 2>/dev/null || stop '安装包不完整。' 'the app in the package is damaged.'

  # Again: it may have been opened during the download.
  not_while_running
  # macOS may ask whether Terminal may change another app (App Management).
  refused() { stop '系统不允许「终端」更换应用。请打开「系统设置 → 隐私与安全性 → App 管理」，允许「终端」，退出并重新打开终端，再运行一次。' 'macOS did not let Terminal change the app. Allow Terminal in System Settings > Privacy & Security > App Management, reopen Terminal and run this again.'; }
  if [ -e "$app" ]; then old=$work/old.app; mv "$app" "$old" || refused; fi
  mv "$work/new/$app_name" "$app" || refused
  old=''

  say "装好了：$app" "Installed: $app"
  if [ -z "${FLUXGATE_INSTALL_TEST_DIR:-}" ]; then
    say '正在打开 Fluxgate。以后在「启动台」或「应用程序」里打开它。' 'Opening Fluxgate. You find it in Launchpad and in Applications.'
    open "$app"
  fi
}

fluxgate_install
