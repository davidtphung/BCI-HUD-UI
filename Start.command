#!/bin/bash
# Use from the extracted Ganglion Mac package or a built checkout.
set -eu
cd "$(dirname "$0")"
export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"
export PATH="$PATH:/opt/homebrew/opt/python@3.12/bin:/usr/local/opt/python@3.12/bin"
export PATH="$PATH:/opt/homebrew/opt/python@3.11/bin:/usr/local/opt/python@3.11/bin"
printf '\nTelepathy Studio  /  OpenBCI Ganglion  /  Mac setup\n\n'

# Keep the menu independent of Python. Quitting or running diagnostics must
# work before the first install, even with no network or an incomplete kit.
mode=""
browser=""
music=""
for option in "$@"; do
  case "$option" in
    -h|--help)
      echo "bash Start.command [check|practice|usb|native|doctor] [--no-browser]"
      echo "bash Start.command usb|native --music [--no-browser]"
      exit 0 ;;
    --no-browser) browser="$option" ;;
    --music) music="$option" ;;
    check|practice|usb|native|doctor)
      if [ -n "$mode" ]; then echo "Choose one launcher mode." >&2; exit 2; fi
      mode="$option" ;;
    *) echo "Unknown option. Use bash Start.command --help for available modes." >&2; exit 2 ;;
  esac
done

if [ -z "$mode" ]; then
  echo "Modes 1–4 and 6 need Python 3.11 or 3.12 and internet on first use."
  echo
  echo "1  Software check     Check 400 generated samples, then stop"
  echo "2  Rehearse           Open the local studio with a test signal"
  echo "3  Ganglion USB       BLED112 dongle on this Mac"
  echo "4  Ganglion native    Built-in Bluetooth on a compatible Mac"
  echo "5  Setup diagnostics  Offline checks, no installation or device access"
  echo "6  Ganglion Live      Check 9 electrodes and 4 channels, then play and train"
  echo "Q  Quit"
  while [ -z "$mode" ]; do
    printf 'Choose 1, 2, 3, 4, 5 or 6 [1] '
    read -r choice || { echo "No selection received. Start the kit in Terminal." >&2; exit 1; }
    case "$choice" in
      ""|1) mode=check ;;
      2) mode=practice ;;
      3) mode=usb ;;
      4) mode=native ;;
      5) mode=doctor ;;
      6)
        printf 'Choose receiver  1 BLED112 USB  /  2 Native Bluetooth [1] '
        read -r receiver || exit 1
        case "$receiver" in
          ""|1) mode=usb ;;
          2) mode=native ;;
          *) echo "No receiver selected."; continue ;;
        esac
        music=--music ;;
      q|Q) exit 0 ;;
      *) echo "Enter a menu number or Q." ;;
    esac
  done
fi

if [ -n "$music" ] && [ "$mode" != usb ] && [ "$mode" != native ]; then
  echo "For live music choose usb --music or native --music. Practice is available from the Live page." >&2
  exit 2
fi
if [ ! -s bridge/mac.sh ]; then
  echo "Missing launcher files. Extract the whole Mac kit and keep its folders together." >&2
  exit 1
fi
exec /bin/bash bridge/mac.sh kit "$mode" ${music:+"$music"} ${browser:+"$browser"}
