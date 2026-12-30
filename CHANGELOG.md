# Changelog

All notable changes to this project are documented in this file.

> **Note:** all public communication on this repository is done in English.

## [1.12.0] - 2026-12-30

### Added

- **Several scan destinations and printers from one configuration file**:
  `targets` declares the labels registered on a printer, `profiles` holds the
  scan settings and delivery integrations (shared between printers, with
  `extends` and `null` to unset an inherited value), `defaults` holds the
  settings common to every profile, and `printers` declares several devices.
  The CLI only selects what the file declares (`--target <label>`,
  `--printer <id>`), so it never becomes a second configuration language;
  when several targets or printers are possible without a selector the run is
  rejected with the list of choices. `config resolve` prints the effective
  configuration with secrets redacted. Docker gains `PRINTER` and `TARGET`;
  when either is set the entrypoint no longer forces `-d /scan`, so each
  target keeps the `directory` from the file, and a file that declares
  `printers` or `targets` must not also set `IP`, `NAME` or `LABEL`
  (`TARGET` applies to the scan commands only). Existing flat configuration
  files, the existing CLI flags and containers without `PRINTER`/`TARGET`
  keep their current behaviour unchanged.
- **`--reveal` opens the file manager on a finished scan**: once the scan has
  been delivered, the file still on disk is shown in the system file manager
  with the file selected (`open -R` on macOS, `explorer.exe /select,` on
  Windows, the freedesktop `FileManager1` D-Bus call with an `xdg-open`
  fallback on Linux). Off by default; skipped in containers and on Linux
  without a graphical session, one window per scan rather than one per page,
  and nothing is revealed when the scan was removed after its upload.
- **eSCL walkup ("Scan to Computer") for devices without `DiscoveryTree.xml`**:
  printers whose firmware only implements the standard eSCL endpoints can now
  run in `listen` mode. The app registers a walkup subscription on
  `/eSCL/WalkupSubscriptions` (HTTP or the device's self-signed HTTPS
  endpoint), long-polls the printer panel events, and maps the selected
  shortcut to a scan job. This covers the HP OfficeJet Pro 8120e / 8122e
  series. Auto-detected from the device's eSCL endpoints, whether or not it
  serves `DiscoveryTree.xml`; `--prefer-eSCL` remains available to force eSCL
  on dual-protocol devices.
  When the eSCL endpoint is HTTPS-only, its self-signed certificate is
  accepted by default with a warning; set `ESCL_CERT_FINGERPRINT` to the
  certificate's SHA-256 fingerprint to pin and verify it.
  Walkup support is probed before `listen` selects this protocol, so devices
  that only implement eSCL scanning keep working with `single-scan` and
  `adf-autoscan` instead of being mistaken for walkup devices. `listen` also
  retries capability detection for up to 60 s while the printer boots, so a
  transient 403 does not pin it to the HP protocol until a restart.
- **Nix flake** (`flake.nix` + `packaging/nix/package.nix`): installs the
  self-contained Linux binary shipped with each release (x86_64/aarch64) and
  provides a default configuration under
  `$out/etc/node-hp-scan-to/default.json` via `NODE_CONFIG_DIR`. Usable with
  `nix run github:manuc66/node-hp-scan-to` or `nix profile install`.
- **S3-compatible upload target**: scans (individual images or merged PDFs)
  can be uploaded to AWS S3, MinIO, Cloudflare R2, Wasabi and other
  S3-compatible stores, with SigV4 request signing, bucket prefix, path-style
  addressing and optional STS session tokens. Configured with the new
  `--s3-*` CLI options, the matching `s3_*` config file keys or the
  `S3_*` environment variables (Docker).
- **macOS packages**: each release now also ships a universal2 (Intel &
  Apple Silicon) `.pkg` installer and `.dmg` disk image built natively on a
  dedicated macOS CI job. They wrap the app in a proper
  `node-hp-scan-to.app` bundle (icon, `Info.plist`, bundled `default.json`,
  LaunchAgent reference). Code signing and Apple notarization are wired into
  the pipeline behind secrets and are skipped when none are configured, so
  releases keep working without an Apple Developer account.
- **Homebrew cask** (`packaging/homebrew/node-hp-scan-to.rb`): installs the
  universal `.dmg` on both Intel and Apple Silicon Macs. Its version and DMG
  checksum are refreshed automatically on master after each stable release
  (same mechanism as the Nix flake hashes).
- **Post-processing commands**: `--post-command-pdf` and
  `--post-command-image` (or `post_command_pdf` / `post_command_image` in the
  config file) run external commands over the generated PDFs and the image
  pages respectively, before they are uploaded or cleaned up, e.g. to produce
  PDF/A archives, sign documents, inject metadata or watermark images, without
  bundling or maintaining any of those tools in the project. Each command only
  receives the file type it was configured for. It is given as a program and
  its arguments (the config keys also accept an explicit argument list) and
  supports `{input}` (the file path) and `{output}` (a temp file that replaces
  the file on success); without `{output}` the command is expected to modify
  the file in place. It runs without a shell, so file names are never
  interpreted as shell syntax, and it is stopped if it runs for too long (the
  timeout is configurable with `--post-command-timeout` /
  `post_command_timeout`, with `POST_COMMAND_TIMEOUT` as the fallback default;
  a value a timer cannot honour is refused rather than silently cut to 1 ms).
  Commands that fail never block the flow: the original file is kept and the
  error is logged, and a command leaving an empty file or a symbolic link in
  place of the scan counts as a failure. In the container the commands are set
  with the `POST_COMMAND_PDF` / `POST_COMMAND_IMAGE` environment variables
  (`POST_COMMAND_TIMEOUT` for the fallback timeout). Files a command writes
  beside the scan are treated as part of it — recognized by taking their name
  from the scan file, any other file appearing beside the scan is left
  untouched: S3 and Nextcloud receive them next to the scan, Paperless does
  not (an upload there would become a standalone document), and they are
  removed with the scan only once they were actually delivered.
- **Webhook notifications**: every completed scan POSTs a JSON event
  (`scan-completed`, or `scan-delivery-failed` when a delivery target failed)
  to a configurable URL, carrying the scan metadata, per-page descriptors, the
  outcome of each delivery target and one descriptor per delivered file
  (name, size, SHA-256 and where to fetch it: local path, S3 `bucket`/`key` or
  Nextcloud WebDAV URL) — including the sidecars a post-command writes beside
  the scan and the PDFs the paperless stage generates. Events are signed with HMAC-SHA256 (custom header supported) or
  authenticated with bearer/basic auth, sent with an `idempotency-key` header;
  delivery is best-effort (a single POST, failures are logged). A webhook is
  a notification, not a delivery target: configured alone it never removes the
  scan, retention stays governed by the delivery targets and `keep_files`.
  Each `delivery` entry also carries the identifiers the target returned —
  Paperless task ids, Nextcloud WebDAV URLs, S3 `bucket`/`key` — so a consumer
  can still find the document when no local file is left.
  Two payload profiles: `full` (default, with the scanner IP, the printer
  destination label and the local file paths) and `minimal` (none of those and
  no raw delivery error text, so the event can go to a receiver outside the
  local network), selected with `--webhook-payload` / `webhook_payload` /
  `WEBHOOK_PAYLOAD`.
  Configured with the new `--webhook-*` CLI options, the matching `webhook_*`
  config file keys or the `WEBHOOK_*` environment variables (Docker). The
  event contract is described in `protocol_doc/webhook/openapi.yaml`.
  `metadata.job.count` counts the device jobs behind the scan, not its pages:
  a 3-page ADF scan reports 1, while a multi-page platen session or an
  emulated duplex scan runs several jobs; `pages` lists one descriptor per page.

### Changed

- **Early validation of file patterns**: the `--pattern` / `pattern` value is
  now checked at startup against the file name rules of the **running
  platform** instead of failing when the scan file is written, so existing
  patterns stay valid where they already work. Windows rejects a name that
  the `sanitize-filename` package would change (forbidden characters such as
  `:`, reserved device names, trailing dots/spaces), while Linux and macOS
  (APFS) only reject `/`; a pattern like `"scan"_dd.mm.yyyy_HH:MM:ss` is
  thus rejected on Windows but still fine on POSIX systems. The documented
  pattern example (`--pattern` help, README) was updated to the `: `-free
  `"scan"_dd.mm.yyyy_HHMMss` form, which works everywhere.
- **Default configuration**: the tracked `config/default.json` no longer
  carries a hardcoded device address, so the shipped default works for any
  device instead of pointing at one network. Personal settings belong in
  `config/local.json`, which the `config` package merges over the default and
  git now ignores, or in a directory of your own via `NODE_CONFIG_DIR`; the
  README documents both.
- **`listen` now says why a flatbed page session ended**: when the printer
  reports `ScanPagesComplete`, an unexpected walkup event, a next-page event
  without its WalkupScanToComp companion, or when the printer-declared
  `UserActionTimeout` expires, the log states which of these happened, how
  long after the page it happened and which limit applied. All of these used
  to end the scan silently, which made a document split over two files
  impossible to explain from the logs.
- **`listen` un-registers its HP walkup destination when it stops**: on
  Ctrl-C/SIGTERM, and on any other exit, the printer no longer keeps a
  destination that nobody is listening to. The removal is best effort (a
  printer that refuses it, or a destination already removed, does not delay
  the exit) and every target is registered again on the next start;
  `clear-registrations` still removes them by hand. eSCL walkup subscriptions
  were already removed on shutdown.

### Security

- **Upload error logs**: axios network failures (S3, Nextcloud, Paperless)
  no longer serialize request `config`/`headers`, so SigV4 signatures,
  STS session tokens, Nextcloud basic-auth passwords and Paperless tokens
  cannot appear in logs.
- **Post-processing commands**: the configured program is now validated to
  reject shell metacharacters, and the hook is spawned with `shell` explicitly
  disabled, so a configured command can never be re-parsed as shell syntax.
- **Release workflow downloads**: the nfpm tarball (deb/rpm/apk packaging),
  the WinSW service wrapper bundled into the Windows installer and the
  `wingetcreate` tool used to open the winget PR are now checked against
  pinned SHA-512/SHA-256 hashes before use, so a tampered download fails the
  build. nfpm was also bumped to 2.48.0, and wingetcreate now comes from a
  versioned URL instead of the floating `aka.ms/wingetcreate/latest` alias.
- **Workflow checkout credentials**: every `actions/checkout` step now sets
  `persist-credentials` explicitly (`false` except for the release job that
  pushes the Nix/Homebrew bump), so the workflow `GITHUB_TOKEN` is not left
  in the git configuration for later steps and third-party actions to read.
- **Windows installer signing metadata**: the NSIS installer now carries a
  Windows version resource (product name and version), and the `Publish`
  workflow pins the SignPath artifact configuration (`windows-installer`)
  while passing it the release version, so a signing request is checked
  against the metadata that was actually built. Signing runs in a dedicated
  job that is the only place the SignPath API token is available, and the
  signing action is pinned by commit. The Authenticode signature itself only
  appears once the SignPath Foundation certificate is issued; until then
  releases keep shipping the unsigned installer.

### Fixed

- **A stalled Nextcloud, Paperless or S3 server no longer hangs the scan
  job forever**: upload requests had no timeout, so an unreachable or
  unresponsive target left the job (and the jobs queued behind it) waiting
  indefinitely. Each upload request now gives up after 2 minutes.

- **A flatbed scan is no longer lost when adding the next page fails**: when
  the printer rejects the job for an extra page (503 while it is still busy)
  or the event channel drops between pages, `listen` now keeps the pages it
  already downloaded and saves the document instead of aborting the whole
  scan. `listen` also exits within 5 seconds on Ctrl-C/SIGTERM even when the
  printer does not answer the eSCL subscription removal (a second Ctrl-C exits
  immediately), so a stopped session cannot linger and compete with a new one.
- **Flatbed multi-page scans no longer crash when the printer drops the idle
  connection**: `waitForScanEventFromTarget` (the wait between pages on the
  platen) now finalizes the current scan instead of propagating the
  `ECONNRESET`/`504` when the printer cuts the connection, and bounds the
  wait using the printer-reported `UserActionTimeout` (issue #1802, builds
  on #1543).
- **Debian/RPM packages no longer ship the OpenRC init script**, which made
  `systemctl enable` fail on systemd distributions: the entry in
  `packaging/nfpm.yaml` is now restricted to the `apk` packager
  (issue #1803).
- **Documentation mentions port 8080**: the Linux networking notes and a
  troubleshooting entry now state that scan job creation/page download use
  TCP 8080 in addition to port 80, and `postJob()`/`downloadPage*()` use
  timeouts so a filtered port fails with a clear error (issue #1804).
- **Tests on Windows**: the suite now runs green again on Windows. The README
  help snapshot test compares line endings that git may convert to CRLF, the
  `~` home expansion produced mixed path separators, and the read-only folder
  checks relied on `chmod`, which has no effect on directories on Windows.
  - README snapshot normalization: `test/readme.test.ts` no longer fails on a
    CRLF checkout.
  - `PathHelper.getOutputFolder`: `~` expansion now goes through
    `path.join`, so paths use the platform separator consistently.
  - `PathHelper.checkIfFolderIsWritable` now performs a real temporary write
    (create + delete) instead of `fs.access(W_OK)`, which does not honor ACLs
    or the read-only attribute on Windows; the writability tests use an
    `icacls` deny on Windows (ACLs) and keep the `chmod` approach on POSIX.
  - Timestamp patterns containing `:` cannot produce a valid file name on
    Windows; that formatting case is skipped there.

- **eSCL devices without `DiscoveryTree.xml`** (`src/DeviceClient.ts`,
  `src/scanJobHandlers.ts`, `src/hpModels/EsclScanStatus.ts`,
  `src/readDeviceCapabilities.ts`): support scanners whose firmware omits
  `/DevMgmt/DiscoveryTree.xml` and serve only the standard eSCL endpoints.
  DiscoveryTree 404s/405s are tolerated, capabilities are probed at
  `/eSCL/ScanCapabilities` and `/eSCL/ScannerCapabilities` when the tree
  advertises no scan interface (or when eSCL is explicitly preferred),
  `/NextDocument` is fetched on the device's eSCL base URL, and the eSCL job loop now
  ends on a terminal job state reason instead of `ImagesToTransfer == 0`
  (the latter can be 0 while a multi-page job is still scanning); a 404 from
  `/NextDocument` is treated as the end-of-job signal instead of aborting an
  otherwise successful scan. Only
  `single-scan` from the platen was verified on hardware; the shared ADF/duplex
  job loop is covered by unit tests, including the in-progress `ImagesToTransfer=0`
  case and relative job URLs over port 80.

## [1.11.1] - 2026-08-29

### Fixed

- **Standalone executables**: in interactive terminals the `pretty` log mode
  crashed with `unable to determine transport target for "pino-pretty"`. A
  compiled Bun binary bundles every module, so the pino worker-thread
  transport cannot resolve its target at runtime. Bun now runs pino-pretty
  in-process (the same path already used for the plain/service mode);
  Node.js keeps the worker transport.

### Added

- Tests guarding the Bun pretty-mode regression: a unit test for the
  in-process/worker decision plus an integration test that compiles a real
  Bun executable and runs it in `LOG_FORMAT=pretty` (skipped when bun is not
  installed).
- **Automated releases**: a `Release` GitHub Actions workflow
  (`.github/workflows/release.yml`) that bumps the version, dates the
  changelog, commits and tags in one step (manual `workflow_dispatch`).
  `release.sh` was rewritten to be non-interactive and to match that flow
  (single commit + annotated tag).

## [1.11.0] - 2026-08-29

### Added

- **Standalone executables**: each release now ships self-contained binaries
  (Windows x64, macOS Intel & Apple Silicon, Linux x64/arm64 and Alpine musl
  builds) that need no Node.js installation. They read
  `config/default.json` placed next to the executable.
- **Windows installer** (`setup-node-hp-scan-to-*.exe`) with two modes:
  - _For me_ (default, no admin rights): installs to `%LOCALAPPDATA%`,
    starts hidden at login via a scheduled task, scans go to
    `Documents\hp-scan` (follows OneDrive redirection).
  - _Windows service for all users_: installs to `Program Files`, runs as a
    WinSW service, scans go to `C:\ProgramData\node-hp-scan-to\scans`.
  - During setup it discovers printers on the network, lets you pin one by IP,
    set the destination label shown on the printer's screen, and choose the
    startup behaviour (`listen` or `adf-autoscan`). Ships with a proper app
    icon and trademark/endorsement disclaimers.
- **New `discover` command**: lists every HP scan-capable device found on the
  network. Devices are located via mDNS and verified against the printer's
  proprietary `DiscoveryTree.xml` endpoint, so other network gadgets are
  filtered out. Output is one `name<TAB>ip` pair per device (`--json` for a
  machine-readable array). Handy for picking the right `--name` (recommended
  over a fixed IP, since it keeps working when the printer's DHCP lease
  changes).
- **Linux packages**: `.deb`/`.rpm` (x64/arm64) and Alpine `.apk` (musl)
  packages with a hardened systemd unit (dynamic non-root user,
  `PrivateTmp`, read-only paths), a per-user unit, an example configuration
  in `/etc/node-hp-scan-to/default.json` and scans under
  `/var/lib/node-hp-scan-to`.
- **Release provenance**: release artifacts ship with Sigstore build
  provenance, a CycloneDX SBOM and a `SHA256SUMS.txt` checksum file. The
  pipeline is also wired for code-signing the Windows installer via SignPath
  (test-signing on manual runs, release-signing on tagged releases) — no
  signed installer has been produced yet.
- **BMP scan format**: `-f, --image-format Bmp` in addition to `Jpeg`.
- Structured logging via pino, with a child logger per module.
  - The default stdout output stays **backward compatible**: plain message
    text (one per line), identical to the previous `console.log` output, so
    integrators parsing stdout are not broken.
  - Structured JSON lines are **opt-in** via `LOG_FORMAT=json` (recommended
    for docker log drivers and aggregators).
  - `LOG_FORMAT=pretty` forces human-readable output (time/level/module)
    anywhere; `LOG_FORMAT=plain` forces the legacy message-only text anywhere.
  - `LOG_LEVEL` environment variable (`trace`…`fatal`, default `info`);
    `-D/--debug` enables debug logging from startup.
- Redaction of sensitive fields (`password`, `token`, `authToken`,
  `Authorization`) and sanitized error serialization: axios `config`/`request`
  are never written to logs.
- Local ESLint rule `pino/correct-args-position` enforcing pino argument order
  (object context before message).
- App icon and README banner.
- Automatic AUR and winget package updates on tagged releases.
- Supported device: HP DeskJet Ink Advantage 4530 (the community-reported
  list now lives in `SUPPORTED_DEVICES.md`).

### Changed

- Generated PDFs now embed the scan trigger time in their `/CreationDate`
  and `/ID` metadata instead of the time the PDF was generated, making the
  metadata stable for a given scan (and deterministic in tests).
- The CLI now exits with a non-zero code when the command fails (previously
  errors were logged but the process still exited `0`), so scripts and
  automated tests can detect failures.
- Paperless/Nextcloud upload failures are surfaced as a structured status
  instead of an exception: `single-scan` exits `1` and logs
  "Scan completed but delivery to paperless/nextcloud failed: …" when a
  delivery fails, both targets (paperless and nextcloud) are attempted and
  reported, and temporary files are kept when delivery failed. Long-running
  `listen`/`adf-autoscan` loops are unaffected and keep running.
- Walkup scans now use the **printer-specified `UserActionTimeout`** when
  waiting for the button press on the device instead of a fixed timeout
  ([#1543](https://github.com/manuc66/node-hp-scan-to/issues/1543)).
- The scanner state `BusyWithScanJob` is now recognized and handled (the scan
  is aborted with a clear message) instead of being treated as an unknown
  state.
