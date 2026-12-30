cask "node-hp-scan-to" do
  version "1.12.0"

  # Pinned to the universal DMG attached to each GitHub release and refreshed
  # automatically on master after every stable release (see
  # scripts/update-homebrew-cask.sh). :no_check is only a fallback while
  # the hash of a released DMG is unknown.
  sha256 "fe2c3751dddfbc542fa2ce84426d180672bf1daec456bcb7b35a3757522a7e08"
  url "https://github.com/manuc66/node-hp-scan-to/releases/download/v#{version}/node-hp-scan-to-v#{version}-macos.dmg"
  name "node-hp-scan-to"
  desc "Scan documents from your HP printer to this computer (independent community tool)"
  homepage "https://github.com/manuc66/node-hp-scan-to"

  app "node-hp-scan-to.app"

  caveats <<~EOS
    The app runs in the background and waits for scan jobs started from the
    printer panel. It reads config/default.json next to its binary
    (override with the NODE_CONFIG_DIR environment variable).

    To start it at login, copy the shipped LaunchAgent and edit the paths:
      /Applications/node-hp-scan-to.app/Contents/Resources/io.github.manuc66.node-hp-scan-to.plist
  EOS
end