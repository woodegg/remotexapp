#!/usr/bin/env bash
# Hosted Ubuntu runners only; tests replace sudo/apt/npm with recording peers.
set -euo pipefail

case "${1:-}" in
  check|candidate)
    packages=(libx11-dev libxtst-dev libxdo-dev ripgrep)
    if [[ "$1" == candidate ]]; then packages+=(rsync); fi
    packages+=(xvfb xclip dbus-x11 xfce4-clipman xfce4-settings libglib2.0-bin)
    ;;
  release) packages=(libx11-dev libxtst-dev libxdo-dev ripgrep) ;;
  *) echo "usage: $0 {check|candidate|release}" >&2; exit 2 ;;
esac
[[ $# == 1 ]] || { echo "expected one dependency profile" >&2; exit 2; }

script_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
sudo python3 "$script_dir/configure-ubuntu-apt.py" /etc/apt
apt_options=(-o Acquire::Retries=2 -o Acquire::http::Timeout=15 -o Acquire::https::Timeout=15)
sudo apt-get "${apt_options[@]}" update
sudo apt-get "${apt_options[@]}" install --yes "${packages[@]}"
if [[ "$1" != release ]]; then
  npm install --global esbuild@0.20.1 --fetch-retries=2 --fetch-timeout=30000 --fetch-retry-maxtimeout=10000
fi
