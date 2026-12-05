#!/usr/bin/env bash
#
# Build the iOS app. Run `pnpm --filter @oramics/ios run project` first, or use
# the build:sim / build:device scripts, which do both.
#
#   ./build.sh simulator   unsigned, for the simulator
#   ./build.sh device      signed, needs DEVELOPMENT_TEAM set
set -euo pipefail
cd "$(dirname "$0")"

target="${1:-simulator}"
shared=(-project Daphne.xcodeproj -scheme Daphne -derivedDataPath build)

case "$target" in
  simulator)
    # Nothing is signed for the simulator, which is why this needs no
    # certificate, no team and no provisioning profile.
    xcodebuild "${shared[@]}" \
      -configuration Debug \
      -destination 'generic/platform=iOS Simulator' \
      CODE_SIGNING_ALLOWED=NO \
      CODE_SIGNING_REQUIRED=NO \
      build
    echo
    echo "app: $(pwd)/build/Build/Products/Debug-iphonesimulator/Daphne.app"
    ;;

  device)
    if [ -z "${DEVELOPMENT_TEAM:-}" ]; then
      echo "Set DEVELOPMENT_TEAM to your Apple team id first." >&2
      exit 1
    fi
    xcodebuild "${shared[@]}" \
      -configuration Release \
      -destination 'generic/platform=iOS' \
      DEVELOPMENT_TEAM="$DEVELOPMENT_TEAM" \
      build
    ;;

  *)
    echo "usage: ./build.sh [simulator|device]" >&2
    exit 1
    ;;
esac
