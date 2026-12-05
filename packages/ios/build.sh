#!/usr/bin/env bash
#
# Build the iOS app. Run `pnpm --filter @oramics/ios run project` first, or use
# the build:sim / build:device scripts, which do both.
#
#   ./build.sh simulator   unsigned, for the simulator
#   ./build.sh device      signed .app, needs DEVELOPMENT_TEAM set
#   ./build.sh archive     signed .ipa for App Store Connect, same
set -euo pipefail
cd "$(dirname "$0")"

target="${1:-simulator}"
shared=(-project Daphne.xcodeproj -scheme Daphne -derivedDataPath build)

require_team() {
  if [ -z "${DEVELOPMENT_TEAM:-}" ]; then
    echo "Set DEVELOPMENT_TEAM to your Apple team id first." >&2
    exit 1
  fi
}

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
    require_team
    xcodebuild "${shared[@]}" \
      -configuration Release \
      -destination 'generic/platform=iOS' \
      DEVELOPMENT_TEAM="$DEVELOPMENT_TEAM" \
      build
    ;;

  # What App Store Connect actually takes. `build` leaves a .app, which cannot
  # be uploaded; only an archive can be exported into the .ipa that Transporter
  # and Xcode's Organizer send.
  archive)
    require_team
    archive="$PWD/build/Daphne.xcarchive"
    rm -rf "$archive" build/ipa

    xcodebuild "${shared[@]}" \
      -configuration Release \
      -destination 'generic/platform=iOS' \
      -archivePath "$archive" \
      DEVELOPMENT_TEAM="$DEVELOPMENT_TEAM" \
      archive

    # Written here rather than committed, because the team id belongs in the
    # environment and not in the repository.
    #
    # app-store-connect is the current spelling; the old app-store still works
    # but xcodebuild marks it deprecated. uploadSymbols sends the dSYMs, which
    # is what makes a crash report from a reviewer readable.
    cat > build/ExportOptions.plist <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>method</key>
	<string>app-store-connect</string>
	<key>teamID</key>
	<string>${DEVELOPMENT_TEAM}</string>
	<key>uploadSymbols</key>
	<true/>
	<key>destination</key>
	<string>export</string>
</dict>
</plist>
PLIST

    xcodebuild -exportArchive \
      -archivePath "$archive" \
      -exportOptionsPlist build/ExportOptions.plist \
      -exportPath build/ipa

    echo
    echo "archive: $archive"
    echo "ipa:     $(pwd)/build/ipa"
    echo
    echo "Upload it with Transporter, or open the archive in Xcode:"
    echo "  open '$archive'"
    ;;

  *)
    echo "usage: ./build.sh [simulator|device|archive]" >&2
    exit 1
    ;;
esac
