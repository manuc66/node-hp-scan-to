# node-hp-scan-to

![build](https://github.com/manuc66/node-hp-scan-to/actions/workflows/docker-image.yml/badge.svg)
[![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=node-hp-scan-to&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=node-hp-scan-to)
[![Coverage](https://sonarcloud.io/api/project_badges/measure?project=node-hp-scan-to&metric=coverage)](https://sonarcloud.io/summary/new_code?id=node-hp-scan-to)
![npm](https://img.shields.io/npm/v/node-hp-scan-to)
[![npm](https://img.shields.io/npm/dt/node-hp-scan-to)](https://www.npmjs.com/package/node-hp-scan-to)
[![Docker Pulls](https://img.shields.io/docker/pulls/manuc66/node-hp-scan-to)](https://hub.docker.com/repository/docker/manuc66/node-hp-scan-to)
[![CodeFactor](https://www.codefactor.io/repository/github/manuc66/node-hp-scan-to/badge)](https://www.codefactor.io/repository/github/manuc66/node-hp-scan-to)
[![FOSSA Status](https://app.fossa.com/api/projects/git%2Bgithub.com%2Fmanuc66%2Fnode-hp-scan-to.svg?type=shield)](https://app.fossa.com/projects/git%2Bgithub.com%2Fmanuc66%2Fnode-hp-scan-to?ref=badge_shield)

<p align="center">
  <img src="assets/banner.png" alt="node-hp-scan-to — Scan to Computer" width="720">
</p>

**`node-hp-scan-to`** is a Node.js application that replicates HP's "_Scan to Computer_" functionality by [reverse engineering HP's proprietary protocols](protocol_doc/HP%20Officejet%206500%20E710n-z.md) and supporting the standardized [eSCL protocol](protocol_doc/HP%20PageWide%20Pro%20477dw%20MFP.md), allowing you to scan documents directly from your HP printer's scanner to your Linux, Windows, or macOS computer.

Unlike the original HP program, `node-hp-scan-to` is cross-platform and can be run on a bare-metal desktop or server, or in a container on Docker or Kubernetes. It can also be integrated with third-party document management solutions such as [Paperless-ngx](https://docs.paperless-ngx.com/) and [Nextcloud](https://Nextcloud.com/).

**Disclaimer:** _This project is neither endorsed by nor affiliated with Hewlett-Packard (HP). Any mention or reference to HP is purely descriptive and non-commercial. All reverse engineering of HP's official Windows application and its interaction with devices has been performed independently without cooperation from HP. **This software is provided as-is for educational and personal use only**._

<!-- TOC -->

- [Features](#features)
  - [Supported Devices](#supported-devices)
  - [Supported Functions](#supported-functions)
  - [App Features](#app-features)
  - [Protocol Support](#protocol-support)
  - [Emulated Duplex Scanning Feature](#emulated-duplex-scanning-feature)
  - [Scope and Limitations](#scope-and-limitations)
- [Installation](#installation)
  - [Using NodeJS](#using-nodejs)
  - [Using standalone binaries (Windows, macOS, Linux)](#using-standalone-binaries-windows-macos-linux)
  - [Using Debian / RPM packages](#using-debian--rpm-packages)
    - [Alpine Linux](#alpine-linux)
    - [Saving scans in your own user folder](#saving-scans-in-your-own-user-folder)
    - [Verifying release artifacts](#verifying-release-artifacts)
  - [Using Docker](#using-docker)
  - [Using Arch Linux (AUR)](#using-arch-linux-aur)
- [Usage](#usage)
  - [Command Line (CLI)](#command-line-cli)
    - [Choosing a mode](#choosing-a-mode)
    - [Discovering devices](#discovering-devices)
    - [CLI Options](#cli-options)
    - [CLI Commands](#cli-commands)
      - [`listen`](#listen)
      - [`adf-autoscan`](#adf-autoscan)
      - [`clear-registrations`](#clear-registrations)
      - [`single-scan`](#single-scan)
    - [Post-Processing Command](#post-processing-command)
      - [Files created beside the scan](#files-created-beside-the-scan)
    - [Revealing the Scan](#revealing-the-scan)
    - [Paper Size Configuration](#paper-size-configuration)
      - [Preset Paper Sizes](#preset-paper-sizes)
      - [Custom Sizes](#custom-sizes)
      - [Configuration Precedence](#configuration-precedence)
      - [Important Rules](#important-rules)
      - [Examples](#examples)
    - [Duplex scanning](#duplex-scanning)
  - [Run with Docker](#run-with-docker)
    - [Public Pre-Built Docker image](#public-pre-built-docker-image)
    - [Docker Environment Variables](#docker-environment-variables)
    - [Example for Docker](#example-for-docker)
    - [Example for Docker Compose](#example-for-docker-compose)
  - [Run with Kubernetes](#run-with-kubernetes)
  - [Paperless-ngx](#paperless-ngx)
  - [Configure](#configure)
    - [One configuration file or one per printer](#one-configuration-file-or-one-per-printer)
- [Code signing policy](#code-signing-policy)
- [Troubleshooting](#troubleshooting)
- [Build Source Code](#build-source-code)
  - [Debugging](#debugging)
- [Reverse Engineering](#reverse-engineering)
- [💖 Support this project](#-support-this-project)
- [🙏 Special Thanks](#-special-thanks)
- [License](#license)

<!-- /TOC -->

## Features

### Supported Devices

See [SUPPORTED_DEVICES.md](SUPPORTED_DEVICES.md) for the HP All-in-One Printers
this app has been developed and tested with, the additional devices users have
reported working, and the process for adding a new printer report.

There is a good chance it also works on other unlisted HP All-in-One Printers.

### Supported Functions

- ✔️ JPG and PDF document scan output
- ✔️ Automatic document feeder (ADF) support with dual-side scanning
- ✔️ Multi-page platen scanning
- ✔️ Automatic IP address discovery

### App Features

- ✔️ Multi-platform: Linux, Windows, and macOS
- ✔️ Prebuilt Docker images (multi-architecture)
- ✔️ Command line (CLI) support
- ✔️ Customizable file names, resolutions, and device labels
- ✔️ Clear all registered targets
- ✔️ Emulated double side scan
- ✔️ Multiple output target support:
  - Local folders
  - [Paperless-ngx API](https://docs.paperless-ngx.com/api/) upload
  - [Nextcloud WebDAV](https://docs.Nextcloud.com/server/latest/user_manual/en/files/access_webdav.html) upload
  - S3-compatible (AWS S3, MinIO, Cloudflare R2, Wasabi...) upload
  - Webhook notification: one JSON event per scan (`scan-completed` or
    `scan-delivery-failed`, with an idempotency key), optional HMAC/bearer/basic
    auth, and a `minimal` profile that drops paths and identifiers. See the
    [webhook contract](protocol_doc/webhook/openapi.yaml).

### Protocol Support

Supports both HP proprietary protocols (WalkupScanToComp, WalkupScan, ScanJob) and the standardized eSCL protocol.

- **eSCL-only devices** (e.g., HP ScanJet Pro 4500 fn1): Automatically detected and supported ([#1307](https://github.com/manuc66/node-hp-scan-to/issues/1307))
- **Newer eSCL firmware** (e.g., HP OfficeJet Pro 8120e / 8122e series) that no longer serves `DiscoveryTree.xml` or the HP-proprietary `WalkupScan` endpoints: auto-detected, `single-scan` and `adf-autoscan` fall back to the well-known eSCL endpoints, and `listen` uses standard eSCL walkup subscriptions. When eSCL is only reachable over HTTPS, the printer's self-signed certificate is accepted by default and a warning is logged; set `ESCL_CERT_FINGERPRINT` to the certificate's SHA-256 fingerprint to pin and verify it.
- **Dual-protocol devices**: Uses HP protocols by default; add `--prefer-eSCL` flag to use eSCL instead
- See [eSCL protocol documentation](protocol_doc/HP%20PageWide%20Pro%20477dw%20MFP.md) for technical details

### Emulated Duplex Scanning Feature

The emulated duplex scanning feature allows users to efficiently scan both sides of a document, even on devices that do
not natively support duplex scanning. However, please note that this feature is only available in listen mode and is not supported with ADF-autoscan.

When enabled (as an opt-in feature), it adds an extra entry in the list of scan destinations, labeled with the "duplex"
suffix. When you select this option for the first time, the device scans the front side of the document.

After the front side is scanned, if you choose the duplex option again, the device will trigger a second scan and
produce an assembled output.

If you decide not to scan the back side immediately, the front side scan will be saved in the system and will remain
there until you either scan the back side or perform a single side scan instead.

### Scope and Limitations

- **HP scan-capable devices only.** The app drives the scanner by speaking HP's proprietary scan protocols and eSCL. A device used with `listen` must expose **Scan to Computer** (or eSCL); see [SUPPORTED_DEVICES.md](SUPPORTED_DEVICES.md).
- **Reverse-engineered and best-effort.** It is provided as-is (see the disclaimer above) and behaviour varies between models.
- **It moves scans, it does not process them.** Output targets are a local folder, Paperless-ngx, Nextcloud and S3. OCR, document splitting, duplicate detection and blank-page removal are the destination's job (Paperless-ngx features or scripts), not this app's.
- **Docker needs the printer IP.** mDNS discovery does not work on the default Docker network, so the printer must be given explicitly (or the container put on a macvlan network).

## Installation

### Using NodeJS

- You must have [NodeJS installed](https://nodejs.org/en/download)

- In a Terminal, run: `npm install node-hp-scan-to`

### Using standalone binaries (Windows, macOS, Linux)

Each [release](https://github.com/manuc66/node-hp-scan-to/releases/latest) ships self-contained executables (no NodeJS required):

| File                                    | Platform                                                           |
| --------------------------------------- | ------------------------------------------------------------------ |
| `setup-node-hp-scan-to-v*.exe`          | Windows 10/11 x64 installer (per-user autostart or system service) |
| `node-hp-scan-to-v*-windows-x64.zip`    | Windows 10/11 x64 portable                                         |
| `node-hp-scan-to-v*-macos.pkg`          | macOS 11+ universal installer (Intel & Apple Silicon)              |
| `node-hp-scan-to-v*-macos.dmg`          | macOS 11+ universal drag-and-drop app bundle                       |
| `node-hp-scan-to-v*-darwin-arm64.zip`   | Apple Silicon portable binary                                      |
| `node-hp-scan-to-v*-darwin-x64.zip`     | Intel Mac portable binary                                          |
| `node-hp-scan-to-v*-linux-x64.tar.gz`   | Linux x64                                                          |
| `node-hp-scan-to-v*-linux-arm64.tar.gz` | Linux ARM64                                                        |

Extract the archive anywhere and run `node-hp-scan-to` from its folder. It automatically reads the `config/default.json` shipped next to the binary; edit it to your needs.

The Windows installer offers two modes:

- _For me_ (default, no admin rights): installs to `%LOCALAPPDATA%\Programs\node-hp-scan-to`, saves scans to the `hp-scan` folder inside your Documents (follows OneDrive redirection) and starts hidden at login via a scheduled task, with a persistent log in `%APPDATA%\node-hp-scan-to\logs\scan.log`
- _Windows service for all users_: installs to `Program Files`, runs as a service via [WinSW](https://github.com/winsw/winsw) and saves scans to `C:\ProgramData\node-hp-scan-to\scans`

Both modes also let you pick the startup behaviour: waiting for scan jobs triggered from the printer panel, or scanning automatically each time paper is loaded into the document feeder (`adf-autoscan`).

The macOS installer (`.pkg`) installs `node-hp-scan-to.app` into `/Applications`; the `.dmg` offers the same bundle for drag-and-drop installation. The bundled app is a universal2 binary (Intel + Apple Silicon), runs in the background and waits for scan jobs started from the printer panel. To start it at login, install the shipped LaunchAgent (edit the paths first, see `packaging/io.github.manuc66.node-hp-scan-to.plist`):

```bash
cp /Applications/node-hp-scan-to.app/Contents/Resources/io.github.manuc66.node-hp-scan-to.plist ~/Library/LaunchAgents/
launchctl load ~/Library/LaunchAgents/io.github.manuc66.node-hp-scan-to.plist
```

Notes:

- **Windows**: SmartScreen may warn about the installer — click _More info_ → _Run anyway_. It is Authenticode-signed through SignPath once the SignPath Foundation certificate is issued (see [Code signing policy](#code-signing-policy)); before that it is unsigned.
- **macOS**: the app is unsigned and un-notarized, so Gatekeeper may block it on first run. Either right-click → _Open_, or clear the quarantine flag with `xattr -cr /Applications/node-hp-scan-to.app`

### Using Debian / RPM packages

`.deb` and `.rpm` packages (`amd64`/`arm64`) are attached to each [release](https://github.com/manuc66/node-hp-scan-to/releases/latest). They install `/usr/bin/node-hp-scan-to`, a `node-hp-scan-to.service` systemd unit (enabled with `systemctl enable --now node-hp-scan-to`) and an example configuration in `/etc/node-hp-scan-to/default.json`:

```bash
sudo apt install ./node-hp-scan-to_*_amd64.deb
# or
sudo rpm -i node-hp-scan-to-*.x86_64.rpm
```

Scans are saved under `/var/lib/node-hp-scan-to` by default when running as a service.

Linux networking notes:

- the service only makes **outbound** connections: mDNS discovery (UDP 5353 multicast), plain HTTP calls to the printer itself on port 80 (discovery tree, registration, capabilities, polling, eSCL scan job creation and page download), HTTP on port 8080 for scan job creation and page download on the non-eSCL path, HTTPS to the printer on port 443 when its eSCL endpoint only speaks TLS (the local self-signed certificate is accepted with a warning unless `ESCL_CERT_FINGERPRINT` pins it; read the fingerprint with `openssl s_client -connect <printer>:443 </dev/null 2>/dev/null | openssl x509 -noout -fingerprint -sha256`), and HTTPS uploads to Paperless-ngx/Nextcloud when configured — nothing listens for the scanning flow itself
- `--health-check` listens on **all interfaces** (port 3000 by default); restrict it with a local firewall rule if that matters to you, or drop the flag from `/usr/lib/systemd/system/node-hp-scan-to.service`
- the packaged systemd unit runs under a dynamic non-root user with `PrivateTmp`, read-only system paths and an empty capability set

#### Alpine Linux

`.apk` packages (`x86_64`/`aarch64`) are attached to each [release](https://github.com/manuc66/node-hp-scan-to/releases/latest). They ship a **musl** build, install the binary, an OpenRC service and `/etc/node-hp-scan-to/default.json`, and create a `node-scan` system user (scans land in `/var/lib/node-hp-scan-to`):

```sh
apk add ./node-hp-scan-to_*_x86_64.apk
rc-update add node-hp-scan-to default
rc-service node-hp-scan-to start
```

#### Saving scans in your own user folder

The system service is sandboxed on purpose, so point it at your home folder this way:

1. set `"directory"` in `/etc/node-hp-scan-to/default.json` to your folder
2. allow writes through the sandbox and to the dynamic user:

```bash
sudo systemctl edit node-hp-scan-to
# add:
#   [Service]
#   ReadWritePaths=/home/YOU/Documents/scans
#   SupplementaryGroups=users
# then: sudo chmod g+w /home/YOU/Documents/scans
```

Simpler alternative — run the app **as yourself** with the shipped per-user unit:

```bash
mkdir -p ~/.config/node-hp-scan-to
cp /etc/node-hp-scan-to/default.json ~/.config/node-hp-scan-to/
systemctl --user enable --now node-hp-scan-to
# optional: also start at boot without being logged in
sudo loginctl enable-linger "$USER"
```

#### Verifying release artifacts

Every release artifact ships with a Sigstore build provenance attestation bound to the exact commit and workflow that produced it, plus a dependency SBOM (CycloneDX), and a checksum file:

```bash
gh attestation verify node-hp-scan-to_*_amd64.deb -R manuc66/node-hp-scan-to
gh attestation verify release/node-hp-scan-to.sbom.json -R manuc66/node-hp-scan-to --predicate-type https://cyclonedx.org/bom
sha256sum -c SHA256SUMS.txt
```

### Using Docker

- You must have [Docker installed](https://www.docker.com/get-started/)

- In a Terminal, run: `docker run -d -e IP="IP_ADDRESS_OF_PRINTER" -e PGID=1000 -e PUID=1000 docker.io/manuc66/node-hp-scan-to`

- For more Docker options, see the [Run with Docker](#run-with-docker) section

- For running with Docker Compose, see the [Example for Docker Compose](#example-for-docker-compose) section

### Using Arch Linux (AUR)

- The package is available in the Arch User Repository (AUR) as `node-hp-scan-to`

- Install it using your preferred AUR helper, for example:
  ```bash
  yay -S node-hp-scan-to
  ```
  or
  ```bash
  paru -S node-hp-scan-to
  ```

## Usage

### Command Line (CLI)

Running the app with NodeJS using the `npx` command:

`npx node-hp-scan-to`

Main options:

- `-a, --address <ip>`: Printer IP (e.g., `192.168.0.5`)
- `-d, --directory <path>`: Save scans to (e.g., `~/scans`)

Example usage:

`npx node-hp-scan-to -a 192.168.0.5 -d ~/scans`

#### Choosing a mode

The command you run decides what triggers a scan:

| Command                  | A scan starts when…                                            | On the printer panel                                     |
| ------------------------ | -------------------------------------------------------------- | -------------------------------------------------------- |
| `listen` *(default)*     | you pick the app in **Scan to Computer** and start the job      | the app appears under its `--label` (default: hostname)  |
| `adf-autoscan`           | paper is loaded into the document feeder                        | nothing                                                   |
| `single-scan`            | you run the command; it scans once, then exits                  | nothing                                                   |
| `discover`               | – it only lists the HP devices found on the network             | nothing                                                   |
| `clear-registrations`    | – it only clears the targets this app registered on the device  | nothing                                                   |

With no command, `listen` runs. In Docker, select the command with the `MAIN_COMMAND` environment variable.

#### Discovering devices

`npx node-hp-scan-to discover`

Lists every HP scan-capable device found on the network, one `name<TAB>ip` pair per line. Devices are discovered through mDNS and verified against the printer's proprietary `DiscoveryTree.xml` endpoint, so other network gadgets are filtered out. Useful to pick the right `-n/--name` value (recommended over a fixed IP, since it keeps working when the printer's DHCP lease changes).

Options: `--timeout <seconds>` (browsing window, default 5), `--json` (machine-readable array), `--ip <address[:port]>` (verify a single address), `--name <prefix>` (only keep matching names). Exit code is `0` when at least one device was found.

#### CLI Options

Summary of the options shared across commands. Each command's own `--help` output (see [CLI Commands](#cli-commands)) is the authoritative list; options that only apply to some commands or modes are marked in the description.

| Option                                | Description                                                                                                                                                                                                                    | Example/Default                                                   |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `-a`, `--address`                     | Printer IP address.                                                                                                                                                                                                            | `-a 192.168.0.5` (no default)                                     |
| `-d`, `--directory`                   | Directory to save scanned documents. Defaults to `/tmp/scan-to-pc<random value>` if not set.                                                                                                                                   | `-d /tmp/scan-to-pc1234`                                          |
| `-D`, `--debug`                       | Enable debug logging.                                                                                                                                                                                                          | `-D` (disabled by default)                                        |
| `-f`, `--image-format`                | Image format for scans (when not PDF).                                                                                                                                                                                         | `-f Jpeg` (choices: Jpeg, Bmp)                                    |
| `-h`, `--height`                      | Scan height in pixels. Defaults to `max` (the device maximum).                                                                                                                                                                 | `-h 3507`                                                         |
| `-k`, `--keep-files`                  | Retain scanned files after uploading to Paperless-ngx or Nextcloud (disabled by default).                                                                                                                                      | `-k` (disabled by default)                                        |
| `-l`, `--label`                       | The name of the computer running this app. Defaults to the hostname.                                                                                                                                                           | `-l <hostname>` (default: system hostname)                        |
| `-n`, `--name`                        | Printer name (quote if it contains spaces).                                                                                                                                                                                    | `-n "Officejet 6500 E710n-z"` (no default)                        |
| `-o`, `--paperless-token`             | The paperless token. Required unless `--paperless-token-file` is used. Overrides if both are provided.                                                                                                                         | `-o xxxxxxxxxxxx` (no default)                                    |
| `--paperless-token-file`              | File name that contains the paperless token. Required unless `--paperless-token` is used. Takes precedence if both are provided.                                                                                               | `--paperless-token-file some/path/to/file` (no default)           |
| `-p`, `--pattern`                     | Filename pattern (no extension). Use quotes for static text, supports date/time masks (see [dateformat docs](https://www.npmjs.com/package/dateformat#mask-options)). Defaults to `scan<increasing number>_page<page number>`. | `-p scan1_page1`                                                  |
| `-r`, `--resolution`                  | Scan resolution in DPI. Defaults to 200.                                                                                                                                                                                       | `-r 200`                                                          |
| `--mode <mode>`                       | Selects the scan mode (default: Color) (choices: "Gray", "Color").                                                                                                                                                             | `--mode Gray`                                                     |
| `--paper-size <size>`                 | Paper size preset: A4 (default), Letter, Legal, A5, B5, or Max (case-insensitive). Cannot be used with `--paper-dim`.                                                                                                          | `--paper-size Letter`                                             |
| `--paper-orientation <orientation>`   | Paper orientation: portrait (default) or landscape. Applied to `--paper-size` only.                                                                                                                                            | `--paper-orientation landscape`                                   |
| `--paper-dim <dimensions>`            | Custom paper dimensions with unit (e.g., 21x29.7cm, 8.5x11in, 210x297mm). Cannot be used with `--paper-size`.                                                                                                                  | `--paper-dim 8.5x11in`                                            |
| `-s`, `--paperless-post-document-url` | Paperless-ngx API URL for uploading documents.                                                                                                                                                                                 | `-s https://domain.tld/api/documents/post_document/` (no default) |
| `-t`, `--temp-directory`              | Temporary directory for processing. Defaults to `/tmp/scan-to-pc<random value>` if not set.                                                                                                                                    | `-t /tmp/scan-to-pc5678`                                          |
| `-w`, `--width`                       | Scan width in pixels. Defaults to `max` (the device maximum).                                                                                                                                                                  | `-w 2481`                                                         |
| `--device-up-polling-interval`        | Polling interval (in milliseconds) to check if the printer is online.                                                                                                                                                          | `--device-up-polling-interval 5000` (no default)                  |
| `--pdf`                               | Force the scan result to be a PDF document (the default depends on the device choice). `single-scan` and `adf-autoscan` only.                                                                                                  | `--pdf` (disabled by default)                                     |
| `--duplex`                            | Scan both sides if the device supports it. `single-scan` and `adf-autoscan` only; in `listen` mode duplex is chosen on the device panel.                                                                                       | `--duplex` (disabled by default)                                  |
| `--prefer-eSCL`                       | Prefer the eSCL protocol when the device supports both eSCL and the HP protocols.                                                                                                                                              | `--prefer-eSCL` (disabled by default)                             |
| `--add-emulated-duplex [mode]`        | Add an extra scan target that emulates duplex on devices without native duplex. `listen` mode only. Mode: `document-wise` (default), `page-wise`, `reverse-front` or `reverse-both`.                                           | `--add-emulated-duplex page-wise`                                 |
| `--emulated-duplex-label <label>`     | Label of the emulated duplex target. Defaults to the main label with a `duplex` suffix. Only with `--add-emulated-duplex`.                                                                                                     | `--emulated-duplex-label "Duplex"`                                |
| `--health-check`                      | Start an HTTP health-check endpoint (listens on all interfaces).                                                                                                                                                               | `--health-check` (disabled by default)                            |
| `--health-check-port <port>`          | Port for the HTTP health-check endpoint.                                                                                                                                                                                       | `--health-check-port 3000` (default: 3000)                        |
| `--pollingInterval <ms>`              | Time interval between each lookup for content in the ADF. `adf-autoscan` only.                                                                                                                                                 | `--pollingInterval 1000` (default: 1000)                          |
| `--start-scan-delay <ms>`             | Wait delay before triggering the scan once paper is detected in the ADF. `adf-autoscan` only.                                                                                                                                  | `--start-scan-delay 5000` (default: 5000)                         |
| `--nextcloud-password`                | Nextcloud app password. Required unless `--nextcloud-password-file` is used. Overrides if both are provided.                                                                                                                   | `--nextcloud-password mypassword` (no default)                    |
| `--nextcloud-password-file`           | File containing the Nextcloud app password. Required unless `--nextcloud-password` is used. Takes precedence if both are provided.                                                                                             | `--nextcloud-password-file /path/to/file` (no default)            |
| `--nextcloud-upload-folder`           | Nextcloud folder for uploads. Defaults to `scan`.                                                                                                                                                                              | `--nextcloud-upload-folder scan`                                  |
| `--nextcloud-url`                     | Nextcloud instance URL.                                                                                                                                                                                                        | `--nextcloud-url https://domain.tld` (no default)                 |
| `--nextcloud-username`                | Nextcloud username with write access to the upload folder.                                                                                                                                                                     | `--nextcloud-username user` (no default)                          |
| `--s3-url`                            | S3-compatible endpoint URL.                                                                                                                                                                                                    | `--s3-url https://s3.us-east-1.amazonaws.com` (no default)        |
| `--s3-region`                         | S3 region used for request signing. Defaults to `us-east-1`.                                                                                                                                                                   | `--s3-region eu-west-1`                                           |
| `--s3-access-key-id`                  | S3 access key id.                                                                                                                                                                                                              | `--s3-access-key-id AKIA...` (no default)                         |
| `--s3-secret-access-key`              | S3 secret access key. Required unless `--s3-secret-access-key-file` is used. Overrides if both are provided.                                                                                                                   | `--s3-secret-access-key ...` (no default)                         |
| `--s3-secret-access-key-file`         | File containing the S3 secret access key. Required unless `--s3-secret-access-key` is used. Takes precedence if both are provided.                                                                                             | `--s3-secret-access-key-file /path/to/file` (no default)          |
| `--s3-bucket`                         | S3 bucket to upload scans into.                                                                                                                                                                                                | `--s3-bucket scans` (no default)                                  |
| `--s3-prefix`                         | Folder (prefix) inside the bucket. Defaults to the bucket root.                                                                                                                                                                | `--s3-prefix 2026/08`                                             |
| `--s3-force-path-style`               | Force path-style addressing (required for MinIO, Cloudflare R2, Wasabi...).                                                                                                                                                    | `--s3-force-path-style` (disabled by default)                     |
| `--s3-session-token`                  | S3 session token for temporary credentials.                                                                                                                                                                                    | `--s3-session-token ...` (no default)                             |
| `--webhook-url`                       | Webhook URL to POST scan events to (JSON with idempotency-key header).                                                                                           | `--webhook-url https://n8n.example/webhook/scan` (no default)      |
| `--webhook-auth`                      | Auth scheme for the webhook request: `none`, `hmac`, `bearer` or `basic` (default: inferred from the configured credentials).                                                                                                    | `--webhook-auth hmac` (auto)                                       |
| `--webhook-auth-header`               | Header name carrying the HMAC signature.                                                                                                                                                                                         | `x-webhook-signature` (default)                                    |
| `--webhook-secret`                    | HMAC-SHA256 signing secret, used as-is (not hex-decoded); the resulting signature is sent as hex in the auth header. Required unless `--webhook-secret-file` is used. Overrides if both are provided.                            | `--webhook-secret s3cr3t` (no default)                             |
| `--webhook-secret-file`               | File containing the HMAC signing secret. Required unless `--webhook-secret` is used. Takes precedence if both are provided.                                                                                                      | `--webhook-secret-file /path/to/file` (no default)                 |
| `--webhook-token`                     | Bearer token sent as `Authorization: Bearer <token>`.                                                                                                                                                                            | `--webhook-token tok...` (no default)                              |
| `--webhook-username` / `--webhook-password` | Basic auth credentials sent as `Authorization: Basic`.                                                                                                                                                                     | `--webhook-username scanner --webhook-password ...` (no default)   |
| `--webhook-payload`                   | Event profile: `full` (default) or `minimal`. `minimal` drops the scanner IP, the printer destination label, every local file path and the raw delivery error text.                                                          | `--webhook-payload minimal` (default: `full`)                       |

**Notes:**

- Date/time patterns for `--pattern` follow the [dateformat](https://www.npmjs.com/package/dateformat) library's "Mask options" section.

- Defaults like `/tmp/scan-to-pc<random value>` include a random suffix in practice (e.g., `/tmp/scan-to-pc1234`).

#### CLI Commands

##### `listen`

By default, this app runs the `listen` command as the default mode. It will listen to the print for new job and trigger based on the selection on the device.

Run `npx node-hp-scan-to listen --help` to get the full list of command options.

<!-- BEGIN HELP command: listen -->
```text
Usage:  listen [options]

Listen the device for new scan job to save to this target

Output Options:
  -d, --directory <dir>                                            Directory where scans are saved (default: /tmp/scan-to-pcRANDOM)
  -p, --pattern <pattern>                                          Pattern for filename (i.e. "scan"_dd.mm.yyyy_HHMMss, default would be scanPageNUMBER), make sure that the pattern is enclosed in extra quotes, avoid ":" as it is invalid on windows
  -f, --image-format <format>                                      Image format for scans (when not PDF): Jpeg (default) or Bmp
  -k, --keep-files                                                 Keep the scan files on the file system when sent to external systems for local backup and easy access (default: false)
  --post-command-pdf <command>                                     Command run on every generated PDF, given as a program and its arguments ({input} is the file path; when the command contains {output} the output file replaces it, e.g. a Ghostscript PDF/A conversion).
  --post-command-image <command>                                   Command run on every delivered image page, given as a program and its arguments ({input} is the file path; when the command contains {output} the output file replaces it).
  --post-command-timeout <milliseconds>                            Timeout in milliseconds for the post-command hooks before they are killed (default: 300000)
  --reveal                                                         Open the system file manager on each scan that stays on disk, with the file selected (desktop sessions only; skipped in containers and headless sessions) (default: false)

Scan Options:
  -r, --resolution <dpi>                                           Resolution in DPI of the scans (default: 200)
  --mode <mode>                                                    Selects the scan mode (default: Color) (choices: "Gray", "Color")
  -w, --width <width>                                              Width in pixels of the scans (default: max)
  -h, --height <height>                                            Height in pixels of the scans (default: max)
  --paper-size <size>                                              Paper size preset: A4 (default), Letter, Legal, A5, B5, or Max (case-insensitive)
  --paper-orientation <orientation>                                Paper orientation: portrait (default) or landscape. Applied to --paper-size only. (choices: "portrait", "landscape")
  --paper-dim <dimensions>                                         Custom paper dimensions with unit (e.g., 21x29.7cm, 8.5x11in, 210x297mm). Cannot be used with --paper-size.
  -t, --temp-directory <dir>                                       Temp directory used for processing (default: /tmp/scan-to-pcRANDOM)
  --prefer-eSCL                                                    Prefer eSCL protocol if available

Options:
  --device-up-polling-interval <deviceUpPollingInterval>           Device up polling interval in milliseconds
  --help                                                           display help for command

Paperless Options:
  -s, --paperless-post-document-url <paperless_post_document_url>  The paperless post document url (example: https://domain.tld/api/documents/post_document/)
  -o, --paperless-token <paperless_token>                          The paperless token. Either this or paperless-token-file is required for paperless integration.
  --paperless-token-file <paperless_token_file>                    File name that contains the paperless token. Either this or paperless-token is required for paperless integration.
  --paperless-group-multi-page-scan-into-a-pdf                     Combine multiple scanned images into a single PDF document
  --paperless-always-send-as-pdf-file                              Always convert scan job to pdf before sending to paperless

Nextcloud Options:
  --nextcloud-url <nextcloud_url>                                  The nextcloud url (example: https://domain.tld)
  --nextcloud-username <nextcloud_username>                        The nextcloud username
  --nextcloud-password <nextcloud_app_password>                    The nextcloud app password for username. Either this or nextcloud-password-file is required for nextcloud integration.
  --nextcloud-password-file <nextcloud_app_password_file>          File name that contains the nextcloud app password for username. Either this or nextcloud-password is required for nextcloud integration.
  --nextcloud-upload-folder <nextcloud_upload_folder>              The upload folder where documents or images are uploaded (default: scan)

S3 Options:
  --s3-url <s3_url>                                                The S3-compatible endpoint url (example: https://s3.us-east-1.amazonaws.com)
  --s3-region <s3_region>                                          The S3 region used for request signing (default: us-east-1)
  --s3-access-key-id <s3_access_key_id>                            The S3 access key id
  --s3-secret-access-key <s3_secret_access_key>                    The S3 secret access key. Either this or s3-secret-access-key-file is required for the s3 integration.
  --s3-secret-access-key-file <s3_secret_access_key_file>          File name that contains the S3 secret access key. Either this or s3-secret-access-key is required for the s3 integration.
  --s3-bucket <s3_bucket>                                          The S3 bucket where scans are uploaded
  --s3-prefix <s3_prefix>                                          The folder (prefix) inside the bucket where scans are uploaded (default: bucket root)
  --s3-force-path-style                                            Force path-style addressing (required for MinIO, Cloudflare R2, Wasabi...)
  --s3-session-token <s3_session_token>                            The S3 session token for temporary credentials (optional)

Webhook Options:
  --webhook-url <webhook_url>                                      The webhook url to POST scan events to (JSON with an idempotency-key header, best-effort delivery)
  --webhook-auth <webhook_auth>                                    Auth scheme for the webhook request: none, hmac, bearer or basic (default: inferred from the configured credentials) (choices: "none", "hmac", "bearer", "basic")
  --webhook-auth-header <webhook_auth_header>                      Header name carrying the HMAC signature (default: x-webhook-signature)
  --webhook-secret <webhook_secret>                                Secret used to sign the payload (HMAC-SHA256, hex) sent in the webhook-auth-header. Either this or webhook-secret-file.
  --webhook-secret-file <webhook_secret_file>                      File name that contains the webhook signing secret. Either this or webhook-secret.
  --webhook-token <webhook_token>                                  Bearer token sent as Authorization: Bearer <token>
  --webhook-username <webhook_username>                            Basic auth username sent as Authorization: Basic
  --webhook-password <webhook_password>                            Basic auth password for webhook-username
  --webhook-payload <webhook_payload>                              What the event carries: full (scanner IP, printer destination label, local file paths) or minimal (no identifying field, never a filesystem path) (choices: "full", "minimal")

Device Control Screen Options:
  --target <label>                                                 Restrict the run to the configured target with this label (default: every target for listen, the only one for single-scan and adf-autoscan)
  -l, --label <label>                                              The label to display on the device (the default is the hostname)
  --add-emulated-duplex [mode]                                     Enable emulated duplex scanning, with optional assembly mode (default: document-wise) (choices: "page-wise", "document-wise", "reverse-front", "reverse-both")
  --emulated-duplex-label <label>                                  The emulated duplex label to display on the device (the default is to suffix the main label with duplex)

Global Options:
  -a, --address <ip>                                               IP address of the device, when specified, the ip will be used instead of the name
  -n, --name <name>                                                Name of the device to lookup for on the network
  -D, --debug                                                      Enable debug
  --printer <id>                                                   Select the configured printer to use (default: the only one)
  --health-check                                                   Start an http health check endpoint
  --health-check-port <health-check-port>                          Define the port for the HTTP health check endpoint
```
<!-- END HELP command: listen -->

In `listen` (and `adf-autoscan`) mode, scans are delivered on a background queue and the PDF merge runs in a worker thread, so the loop keeps responding to the printer while processing — see the [processing pipeline](docs/processing-pipeline.md) page.

##### `adf-autoscan`

Running `npx node-hp-scan-to adf-autoscan` will automatically trigger a scan job as soon as the ADF (automatic document feeder) on the printer's scanner is loaded with paper.

You can also set the environment variable `MAIN_COMMAND="adf-autoscan"` with Docker. Example:

```sh
docker run -e MAIN_COMMAND="adf-autoscan" -e CMDLINE=--debug docker.io/manuc66/node-hp-scan-to:latest
```

###### Logging

Logs go to stdout. The default output is **backward compatible** with the
previous plain-text messages (one message per line), so existing scripts that
parse stdout keep working unchanged. In an interactive terminal they are
formatted for humans instead.

Structured JSON lines are available **opt-in** via `LOG_FORMAT=json` — the
recommended choice for docker log drivers and aggregators such as Loki or ELK.

| Env var      | Values                            | Effect                                                                                                                                                                                                                                                   |
| ------------ | --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `LOG_LEVEL`  | `trace` … `fatal`                 | Minimum level to emit (default `info`). `debug` shows HTTP traces too.                                                                                                                                                                                   |
| `LOG_FORMAT` | `auto`, `pretty`, `plain`, `json` | `auto` (default): pretty in a terminal, legacy plain message text otherwise. `pretty` forces time/level/module output anywhere (no ANSI in non-TTY). `plain` forces the legacy message-only text anywhere. `json` forces structured JSON lines anywhere. |

Sensitive fields (`password`, `token`, `authToken`, `Authorization`) are
redacted as `[Redacted]` in every log line.

Run `npx node-hp-scan-to adf-autoscan --help` to get command line usage help.

<!-- BEGIN HELP command: adf-autoscan -->
```text
Usage:  adf-autoscan [options]

Automatically trigger a new scan job to this target once paper is detected in
the automatic document feeder (adf)

Output Options:
  -d, --directory <dir>                                            Directory where scans are saved (default: /tmp/scan-to-pcRANDOM)
  -p, --pattern <pattern>                                          Pattern for filename (i.e. "scan"_dd.mm.yyyy_HHMMss, default would be scanPageNUMBER), make sure that the pattern is enclosed in extra quotes, avoid ":" as it is invalid on windows
  -f, --image-format <format>                                      Image format for scans (when not PDF): Jpeg (default) or Bmp
  -k, --keep-files                                                 Keep the scan files on the file system when sent to external systems for local backup and easy access (default: false)
  --post-command-pdf <command>                                     Command run on every generated PDF, given as a program and its arguments ({input} is the file path; when the command contains {output} the output file replaces it, e.g. a Ghostscript PDF/A conversion).
  --post-command-image <command>                                   Command run on every delivered image page, given as a program and its arguments ({input} is the file path; when the command contains {output} the output file replaces it).
  --post-command-timeout <milliseconds>                            Timeout in milliseconds for the post-command hooks before they are killed (default: 300000)
  --reveal                                                         Open the system file manager on each scan that stays on disk, with the file selected (desktop sessions only; skipped in containers and headless sessions) (default: false)
  --pdf                                                            If specified, the scan result will always be a pdf document, the default depends on the device choice

Scan Options:
  -r, --resolution <dpi>                                           Resolution in DPI of the scans (default: 200)
  --mode <mode>                                                    Selects the scan mode (default: Color) (choices: "Gray", "Color")
  -w, --width <width>                                              Width in pixels of the scans (default: max)
  -h, --height <height>                                            Height in pixels of the scans (default: max)
  --paper-size <size>                                              Paper size preset: A4 (default), Letter, Legal, A5, B5, or Max (case-insensitive)
  --paper-orientation <orientation>                                Paper orientation: portrait (default) or landscape. Applied to --paper-size only. (choices: "portrait", "landscape")
  --paper-dim <dimensions>                                         Custom paper dimensions with unit (e.g., 21x29.7cm, 8.5x11in, 210x297mm). Cannot be used with --paper-size.
  -t, --temp-directory <dir>                                       Temp directory used for processing (default: /tmp/scan-to-pcRANDOM)
  --prefer-eSCL                                                    Prefer eSCL protocol if available
  --duplex                                                         If specified, all the scans will be in duplex if the device support it

Options:
  --device-up-polling-interval <deviceUpPollingInterval>           Device up polling interval in milliseconds
  --help                                                           display help for command

Paperless Options:
  -s, --paperless-post-document-url <paperless_post_document_url>  The paperless post document url (example: https://domain.tld/api/documents/post_document/)
  -o, --paperless-token <paperless_token>                          The paperless token. Either this or paperless-token-file is required for paperless integration.
  --paperless-token-file <paperless_token_file>                    File name that contains the paperless token. Either this or paperless-token is required for paperless integration.
  --paperless-group-multi-page-scan-into-a-pdf                     Combine multiple scanned images into a single PDF document
  --paperless-always-send-as-pdf-file                              Always convert scan job to pdf before sending to paperless

Nextcloud Options:
  --nextcloud-url <nextcloud_url>                                  The nextcloud url (example: https://domain.tld)
  --nextcloud-username <nextcloud_username>                        The nextcloud username
  --nextcloud-password <nextcloud_app_password>                    The nextcloud app password for username. Either this or nextcloud-password-file is required for nextcloud integration.
  --nextcloud-password-file <nextcloud_app_password_file>          File name that contains the nextcloud app password for username. Either this or nextcloud-password is required for nextcloud integration.
  --nextcloud-upload-folder <nextcloud_upload_folder>              The upload folder where documents or images are uploaded (default: scan)

S3 Options:
  --s3-url <s3_url>                                                The S3-compatible endpoint url (example: https://s3.us-east-1.amazonaws.com)
  --s3-region <s3_region>                                          The S3 region used for request signing (default: us-east-1)
  --s3-access-key-id <s3_access_key_id>                            The S3 access key id
  --s3-secret-access-key <s3_secret_access_key>                    The S3 secret access key. Either this or s3-secret-access-key-file is required for the s3 integration.
  --s3-secret-access-key-file <s3_secret_access_key_file>          File name that contains the S3 secret access key. Either this or s3-secret-access-key is required for the s3 integration.
  --s3-bucket <s3_bucket>                                          The S3 bucket where scans are uploaded
  --s3-prefix <s3_prefix>                                          The folder (prefix) inside the bucket where scans are uploaded (default: bucket root)
  --s3-force-path-style                                            Force path-style addressing (required for MinIO, Cloudflare R2, Wasabi...)
  --s3-session-token <s3_session_token>                            The S3 session token for temporary credentials (optional)

Webhook Options:
  --webhook-url <webhook_url>                                      The webhook url to POST scan events to (JSON with an idempotency-key header, best-effort delivery)
  --webhook-auth <webhook_auth>                                    Auth scheme for the webhook request: none, hmac, bearer or basic (default: inferred from the configured credentials) (choices: "none", "hmac", "bearer", "basic")
  --webhook-auth-header <webhook_auth_header>                      Header name carrying the HMAC signature (default: x-webhook-signature)
  --webhook-secret <webhook_secret>                                Secret used to sign the payload (HMAC-SHA256, hex) sent in the webhook-auth-header. Either this or webhook-secret-file.
  --webhook-secret-file <webhook_secret_file>                      File name that contains the webhook signing secret. Either this or webhook-secret.
  --webhook-token <webhook_token>                                  Bearer token sent as Authorization: Bearer <token>
  --webhook-username <webhook_username>                            Basic auth username sent as Authorization: Basic
  --webhook-password <webhook_password>                            Basic auth password for webhook-username
  --webhook-payload <webhook_payload>                              What the event carries: full (scanner IP, printer destination label, local file paths) or minimal (no identifying field, never a filesystem path) (choices: "full", "minimal")

Device Control Screen Options:
  --target <label>                                                 Restrict the run to the configured target with this label (default: every target for listen, the only one for single-scan and adf-autoscan)

Auto-scan Options:
  --pollingInterval <pollingInterval>                              Time interval in millisecond between each lookup for content in the automatic document feeder
  --start-scan-delay <startScanDelay>                              Once document are detected to be in the adf, this specify the wait delay in millisecond before triggering the scan

Global Options:
  -a, --address <ip>                                               IP address of the device, when specified, the ip will be used instead of the name
  -n, --name <name>                                                Name of the device to lookup for on the network
  -D, --debug                                                      Enable debug
  --printer <id>                                                   Select the configured printer to use (default: the only one)
  --health-check                                                   Start an http health check endpoint
  --health-check-port <health-check-port>                          Define the port for the HTTP health check endpoint
```
<!-- END HELP command: adf-autoscan -->

##### `clear-registrations`

Running `npx node-hp-scan-to clear-registrations` will clear all registered targets on the device (useful for trial and error and debugging).

Run `npx node-hp-scan-to clear-registrations --help` to get command line usage help.

You can also set the environment variable `MAIN_COMMAND="clear-registrations"` with Docker. Example:

```sh
docker run -e MAIN_COMMAND="clear-registrations" docker.io/manuc66/node-hp-scan-to:latest
```

<!-- BEGIN HELP command: clear-registrations -->
```text
Usage:  clear-registrations [options]

Clear the list or registered target on the device

Options:
  -h, --help                               display help for command

Global Options:
  -a, --address <ip>                       IP address of the device, when specified, the ip will be used instead of the name
  -n, --name <name>                        Name of the device to lookup for on the network
  -D, --debug                              Enable debug
  --printer <id>                           Select the configured printer to use (default: the only one)
  --health-check                           Start an http health check endpoint
  --health-check-port <health-check-port>  Define the port for the HTTP health check endpoint
```
<!-- END HELP command: clear-registrations -->

##### `single-scan`

Running `npx node-hp-scan-to single-scan` will directly issue a single scan job

Run `npx node-hp-scan-to single-scan --help` to get command line usage help.

You can also set the environment variable `MAIN_COMMAND="single-scan"` with Docker. Example:

```sh
docker run -e MAIN_COMMAND="single-scan" docker.io/manuc66/node-hp-scan-to:latest
```

<!-- BEGIN HELP command: single-scan -->
```text
Usage:  single-scan [options]

Trigger a new scan job

Output Options:
  -d, --directory <dir>                                            Directory where scans are saved (default: /tmp/scan-to-pcRANDOM)
  -p, --pattern <pattern>                                          Pattern for filename (i.e. "scan"_dd.mm.yyyy_HHMMss, default would be scanPageNUMBER), make sure that the pattern is enclosed in extra quotes, avoid ":" as it is invalid on windows
  -f, --image-format <format>                                      Image format for scans (when not PDF): Jpeg (default) or Bmp
  -k, --keep-files                                                 Keep the scan files on the file system when sent to external systems for local backup and easy access (default: false)
  --post-command-pdf <command>                                     Command run on every generated PDF, given as a program and its arguments ({input} is the file path; when the command contains {output} the output file replaces it, e.g. a Ghostscript PDF/A conversion).
  --post-command-image <command>                                   Command run on every delivered image page, given as a program and its arguments ({input} is the file path; when the command contains {output} the output file replaces it).
  --post-command-timeout <milliseconds>                            Timeout in milliseconds for the post-command hooks before they are killed (default: 300000)
  --reveal                                                         Open the system file manager on each scan that stays on disk, with the file selected (desktop sessions only; skipped in containers and headless sessions) (default: false)
  --pdf                                                            If specified, the scan result will always be a pdf document, the default depends on the device choice

Scan Options:
  -r, --resolution <dpi>                                           Resolution in DPI of the scans (default: 200)
  --mode <mode>                                                    Selects the scan mode (default: Color) (choices: "Gray", "Color")
  -w, --width <width>                                              Width in pixels of the scans (default: max)
  -h, --height <height>                                            Height in pixels of the scans (default: max)
  --paper-size <size>                                              Paper size preset: A4 (default), Letter, Legal, A5, B5, or Max (case-insensitive)
  --paper-orientation <orientation>                                Paper orientation: portrait (default) or landscape. Applied to --paper-size only. (choices: "portrait", "landscape")
  --paper-dim <dimensions>                                         Custom paper dimensions with unit (e.g., 21x29.7cm, 8.5x11in, 210x297mm). Cannot be used with --paper-size.
  -t, --temp-directory <dir>                                       Temp directory used for processing (default: /tmp/scan-to-pcRANDOM)
  --prefer-eSCL                                                    Prefer eSCL protocol if available
  --duplex                                                         If specified, all the scans will be in duplex if the device support it

Options:
  --device-up-polling-interval <deviceUpPollingInterval>           Device up polling interval in milliseconds
  --help                                                           display help for command

Paperless Options:
  -s, --paperless-post-document-url <paperless_post_document_url>  The paperless post document url (example: https://domain.tld/api/documents/post_document/)
  -o, --paperless-token <paperless_token>                          The paperless token. Either this or paperless-token-file is required for paperless integration.
  --paperless-token-file <paperless_token_file>                    File name that contains the paperless token. Either this or paperless-token is required for paperless integration.
  --paperless-group-multi-page-scan-into-a-pdf                     Combine multiple scanned images into a single PDF document
  --paperless-always-send-as-pdf-file                              Always convert scan job to pdf before sending to paperless

Nextcloud Options:
  --nextcloud-url <nextcloud_url>                                  The nextcloud url (example: https://domain.tld)
  --nextcloud-username <nextcloud_username>                        The nextcloud username
  --nextcloud-password <nextcloud_app_password>                    The nextcloud app password for username. Either this or nextcloud-password-file is required for nextcloud integration.
  --nextcloud-password-file <nextcloud_app_password_file>          File name that contains the nextcloud app password for username. Either this or nextcloud-password is required for nextcloud integration.
  --nextcloud-upload-folder <nextcloud_upload_folder>              The upload folder where documents or images are uploaded (default: scan)

S3 Options:
  --s3-url <s3_url>                                                The S3-compatible endpoint url (example: https://s3.us-east-1.amazonaws.com)
  --s3-region <s3_region>                                          The S3 region used for request signing (default: us-east-1)
  --s3-access-key-id <s3_access_key_id>                            The S3 access key id
  --s3-secret-access-key <s3_secret_access_key>                    The S3 secret access key. Either this or s3-secret-access-key-file is required for the s3 integration.
  --s3-secret-access-key-file <s3_secret_access_key_file>          File name that contains the S3 secret access key. Either this or s3-secret-access-key is required for the s3 integration.
  --s3-bucket <s3_bucket>                                          The S3 bucket where scans are uploaded
  --s3-prefix <s3_prefix>                                          The folder (prefix) inside the bucket where scans are uploaded (default: bucket root)
  --s3-force-path-style                                            Force path-style addressing (required for MinIO, Cloudflare R2, Wasabi...)
  --s3-session-token <s3_session_token>                            The S3 session token for temporary credentials (optional)

Webhook Options:
  --webhook-url <webhook_url>                                      The webhook url to POST scan events to (JSON with an idempotency-key header, best-effort delivery)
  --webhook-auth <webhook_auth>                                    Auth scheme for the webhook request: none, hmac, bearer or basic (default: inferred from the configured credentials) (choices: "none", "hmac", "bearer", "basic")
  --webhook-auth-header <webhook_auth_header>                      Header name carrying the HMAC signature (default: x-webhook-signature)
  --webhook-secret <webhook_secret>                                Secret used to sign the payload (HMAC-SHA256, hex) sent in the webhook-auth-header. Either this or webhook-secret-file.
  --webhook-secret-file <webhook_secret_file>                      File name that contains the webhook signing secret. Either this or webhook-secret.
  --webhook-token <webhook_token>                                  Bearer token sent as Authorization: Bearer <token>
  --webhook-username <webhook_username>                            Basic auth username sent as Authorization: Basic
  --webhook-password <webhook_password>                            Basic auth password for webhook-username
  --webhook-payload <webhook_payload>                              What the event carries: full (scanner IP, printer destination label, local file paths) or minimal (no identifying field, never a filesystem path) (choices: "full", "minimal")

Device Control Screen Options:
  --target <label>                                                 Restrict the run to the configured target with this label (default: every target for listen, the only one for single-scan and adf-autoscan)

Global Options:
  -a, --address <ip>                                               IP address of the device, when specified, the ip will be used instead of the name
  -n, --name <name>                                                Name of the device to lookup for on the network
  -D, --debug                                                      Enable debug
  --printer <id>                                                   Select the configured printer to use (default: the only one)
  --health-check                                                   Start an http health check endpoint
  --health-check-port <health-check-port>                          Define the port for the HTTP health check endpoint
```
<!-- END HELP command: single-scan -->

#### Post-Processing Command

Every generated scan file can be handed to an external command **before it is uploaded or cleaned up**. Two independent commands are available, one per file type:

- `--post-command-pdf` (or `post_command_pdf`) runs on the generated **PDFs** — the `--pdf` output mode, and the Paperless `--paperless-always-send-as-pdf-file` / `--paperless-group-multi-page-scan-into-a-pdf` flows;
- `--post-command-image` (or `post_command_image`) runs on the **image pages** (Jpeg/Bmp) — each scan page kept on disk or uploaded as an image.

Each command only ever receives the type it was configured for, so a PDF tool is never handed a Jpeg. Set either or both; leaving both unset disables post-processing.

Typical uses:

| Command | Examples |
|---|---|
| **`--post-command-pdf`** | PDF/A archiving (Ghostscript), digital signature, stamping, metadata injection, OCR text layer |
| **`--post-command-image`** | recompression/resizing, watermarking, EXIF metadata injection, format conversion |

To send a scan somewhere the app does not deliver to, such as mail, chat or another printer, see [Sending scans elsewhere](docs/sending-scans-elsewhere.md).

Each value is a program followed by its arguments, so quote any argument containing spaces. A command takes one of three shapes, and the shape is decided by whether it mentions `{output}`:

**1. Replace the file — write the result to `{output}`.** The command must produce that exact file; it then replaces the scan, atomically.

```sh
# PDF/A archiving — `gs` on Linux/macOS, `gswin64c` on Windows
node-hp-scan-to --address <printer> single-scan --pdf \
  --post-command-pdf 'gs -dPDFA=2 -dBATCH -dNOPAUSE -sDEVICE=pdfwrite -o "{output}" "{input}"'

# Optimise / linearise an existing PDF
node-hp-scan-to --address <printer> single-scan --pdf \
  --post-command-pdf 'qpdf --linearize "{input}" "{output}"'

# Stamp a watermark on every image page
node-hp-scan-to --address <printer> single-scan \
  --post-command-image 'magick "{input}" -gravity center -pointsize 48 -annotate +0+0 DRAFT "{output}"'
```

**2. Edit the file in place — do not use `{output}`.** The command updates `{input}` and must leave it there.

```sh
# EXIF metadata on a Jpeg; -overwrite_original avoids leaving a .jpg_original
node-hp-scan-to --address <printer> single-scan \
  --post-command-image 'exiftool -overwrite_original -XResolution=200 "{input}"'
```

**3. Produce a companion file beside the scan.** The command leaves `{input}` alone and drops a new file next to it. That file travels with the scan — see [Files created beside the scan](#files-created-beside-the-scan).

```sh
# OCR the page to <page>.txt beside it. tesseract takes an output *base*
# name and appends `.txt`, hence {input} is passed twice.
node-hp-scan-to --address <printer> single-scan \
  --post-command-image 'tesseract "{input}" "{input}"'
```

> ℹ️ A command runs **without a shell**: the first token is the executable, the rest are its arguments. Pipes, redirections, `&&`, `;`, backticks, `$…` and other shell syntax are not available — only the `{input}` and `{output}` placeholders are substituted. Run a script or wrapper if you need more.
>
> - **Program**: a name on `PATH` (e.g. `gs`, `magick`, `exiftool`) or an absolute path. Must not contain shell metacharacters (`; & | \` $ < >` or newlines) and cannot be a placeholder (`{input}` is rejected). `cmd /c …` / `sh -c …` do not work — invoke the binary directly.
> - **Arguments**: any characters are allowed (they are never re-parsed), but only `{input}` and `{output}` are substituted; nothing else is expanded.

In the config file, each key accepts the same command line as a string, or an explicit argument list:

```json
{
  "post_command_pdf": ["gs", "-dPDFA=2", "-dBATCH", "-dNOPAUSE", "-sDEVICE=pdfwrite", "-o", "{output}", "{input}"],
  "post_command_image": ["exiftool", "-overwrite_original", "-XResolution=200", "{input}"]
}
```

A command supports two placeholders:

- `{input}`: the absolute path of the generated file. It is **required**: a command without it cannot run on the scan and is rejected at startup.
- `{output}`: an absolute temporary file path. When the command contains `{output}`, the resulting file **replaces the original file** if the command succeeds. A command that cannot overwrite its input in place (Ghostscript is one) should therefore write to `{output}`.

When the command does not use `{output}`, it is expected to modify the file in place.

Failure policy: the scan flow never fails because of a hook. If a command cannot be started, exits with a non-zero code, runs longer than the timeout, produces no `{output}` file, or leaves an empty file (or a symbolic link) in place of the scan, the original file is kept and an error is logged — the flow continues as if that command had not been configured.

The timeout is shared by both commands and defaults to 5 minutes, generous enough for a conversion over a large multi-page scan. It can be changed with `--post-command-timeout <milliseconds>` or `post_command_timeout` in the config file (at most `2147483647`, the largest delay a timer honours, so a value that would be silently cut to 1 ms is refused); the `POST_COMMAND_TIMEOUT` environment variable (milliseconds) sets the fallback default when neither is given, and an unusable value there falls back to the default too. Precedence is the usual **CLI flag → config file → environment/default**, e.g. `node-hp-scan-to ... --post-command-timeout 60000`.

In the container, the two commands are set with the `POST_COMMAND_PDF` and `POST_COMMAND_IMAGE` environment variables, and `POST_COMMAND_TIMEOUT` sets the fallback timeout — see [Docker Environment Variables](#docker-environment-variables). The command runs **inside** the container, so the program must be part of the image: the published image ships no converter, extend it with the tools you need (`FROM manuc66/node-hp-scan-to:latest` then `apk add --no-cache ghostscript`, for example).

##### Files created beside the scan

A command is free to write additional files next to its input (an OCR text, a signature, a manifest). A file is recognized as one of them by its name: it must be named after the file the command received (`page.jpg` → `page.jpg.txt`, `scan.pdf` → `scan.pdf.p7s`). Any other file appearing beside the scan while it is being processed — written by another program, or by the next scan in `listen` — is left untouched: neither delivered nor removed.

Files recognized as sidecars belong to the scan, so:

- **S3 and Nextcloud** receive them alongside the scan itself, and only when they actually received that scan: a sidecar is never sent to a target where the scan itself is missing;
- **Paperless does not**: every upload there becomes a standalone document, and a sidecar would appear as an unrelated entry rather than a companion of the scan.

A sidecar is removed with the scan only when `keep_files` is false **and** it was actually delivered somewhere. If no target accepts it (Paperless-only setup), or if its upload failed, it stays on disk: the hook's output is never thrown away without being sent anywhere.

A failed sidecar upload is reported as a warning only: the scan itself already reached its targets, so the scan is not marked failed and its files are cleaned up normally. In a Paperless-only setup there is nowhere for sidecars to go, so they stay on disk while the scan is cleaned up and accumulate over successive scans; configure an S3 or Nextcloud target if the hook produces files you want delivered (a warning naming the kept files is logged).

#### Revealing the Scan

`--reveal` (or `"reveal": true` in the config file) opens the system file manager on each scan once it has been processed, with the file selected: `open -R` on macOS, `explorer.exe /select,` on Windows, and on Linux the freedesktop `FileManager1` D-Bus interface (Nautilus, Dolphin, Nemo and others), falling back to `xdg-open` on the containing folder. It is off by default.

Only a scan that is still on disk once delivery and cleanup are done is revealed: with `keep_files: false` and a successful upload there is nothing left to show. An image scan opens one window on its first page, not one per page, and in `listen` or `adf-autoscan` a folder that was revealed less than 10 seconds ago is not revealed again, so a run of scans does not keep stealing focus.

The file manager runs on the machine that runs `node-hp-scan-to`, so the option does nothing in a container (the Docker image), on a Linux server without a graphical session (no `DISPLAY` or `WAYLAND_DISPLAY`), or when the file manager cannot be started; the scan itself is never affected.

#### Paper Size Configuration

By default, scans use **A4 paper size** (210×297 mm). You can specify a different paper size or custom dimensions via CLI flags, environment variables, or the config file.

##### Preset Paper Sizes

The following preset sizes are available (case-insensitive):

| Preset           | Dimensions     | Use Case                                                   |
| ---------------- | -------------- | ---------------------------------------------------------- |
| **A4** (default) | 210×297 mm     | Standard European paper size                               |
| **Letter**       | 215.9×279.4 mm | Standard US letter size                                    |
| **Legal**        | 215.9×355.6 mm | Standard US legal size                                     |
| **A5**           | 148×210 mm     | Half of A4 size                                            |
| **B5**           | 176×250 mm     | Between A4 and A5                                          |
| **Max**          | Device maximum | Uses the device's maximum scannable area (not auto-detect) |

##### Custom Sizes

You can specify custom paper dimensions with explicit units using the `--paper-dim` option:

```bash
# Centimeters
npx node-hp-scan-to single-scan --paper-dim 21x29.7cm

# Inches
npx node-hp-scan-to single-scan --paper-dim 8.5x11in

# Millimeters
npx node-hp-scan-to single-scan --paper-dim 210x297mm
```

**Supported units:** `cm`, `mm`, `in` (inches). Units are **required** and **case-insensitive**.

##### Configuration Precedence

Paper size is resolved in the following order (highest to lowest priority):

1. **CLI flags**: `--paper-size` or `--paper-dim`
2. **Environment variables**: `PAPER_SIZE` or `PAPER_DIM`
3. **Config file**: `paper_size` or `paper_dim` in `config/default.json`
4. **Default**: A4 (210×297 mm)

##### Important Rules

- **Cannot specify both `--paper-size` and `--paper-dim` simultaneously.** You must choose one; attempting to use both will result in an error.
- **Resolution (DPI) is independent** of paper size. You can specify both independently:
  ```bash
  npx node-hp-scan-to single-scan --paper-size Letter --resolution 300
  ```
- **Device maximum is respected.** If your custom size exceeds the device's maximum scannable area, the scan will be clamped to the device's limits.
- **"Max" uses device capabilities, not auto-detection.** The `Max` preset uses the device's reported maximum scan area; it does **not** automatically detect the actual paper size in the scanner.

##### Examples

```bash
# Use Letter size
npx node-hp-scan-to single-scan --paper-size Letter

# Use A5 (smaller) size
npx node-hp-scan-to single-scan --paper-size A5

# Use maximum scannable area
npx node-hp-scan-to single-scan --paper-size Max

# Use custom size in centimeters
npx node-hp-scan-to single-scan --paper-dim 21x29.7cm

# Use custom size in inches (8.5" × 11")
npx node-hp-scan-to single-scan --paper-dim 8.5x11in

# With Docker (environment variable)
docker run -e PAPER_SIZE=Letter manuc66/node-hp-scan-to

# With Docker Compose
environment:
  PAPER_SIZE: "Letter"
  PAPER_DIM: null  # Must be null if not using custom dimensions

# In config file (config/default.json)
{
  "paper_size": "A4",
  "paper_dim": null
}
```

#### Duplex scanning

If the device can scan both sides by itself (duplex ADF):

- `single-scan` and `adf-autoscan`: add `--duplex`.
- `listen`: choose the duplex option on the printer panel for the job.

If it can only scan one side, `--add-emulated-duplex` (listen mode only) adds a second destination, suffixed with `duplex`. The first time you select it the front side is scanned; selecting it again scans the back side and the app assembles both sides into one document. The pending front side is kept until you scan the back side or start a single-sided job.

`--add-emulated-duplex <mode>` says how the two passes are assembled (default `document-wise`). Feeder models differ in the order in which each pass comes out, so pick the mode that matches yours:

| Mode            | Front pass | Back pass |
| --------------- | ---------- | --------- |
| `page-wise`     | in order   | in order  |
| `document-wise` | in order   | reversed  |
| `reverse-front` | reversed   | in order  |
| `reverse-both`  | reversed   | reversed  |

"Reversed" means the sheets come out of the feeder back to front. Whatever the mode, the assembled document is in page order 1, 2, 3, …

### Run with Docker

#### Public Pre-Built Docker image

<https://hub.docker.com/repository/docker/manuc66/node-hp-scan-to>

The Docker images follow semantic versioning:

- `latest`: Latest stable release (includes all patch updates)
- `x.y.z`: Specific version (e.g., `1.2.3`)
- `x.y`: Latest patch version of a specific minor version (e.g., `1.2`)
- `x`: Latest minor.patch version of a specific major version (e.g., `1`)
- `master`: Latest build from the master branch (development version)

Note: For most users, the `latest` tag is recommended as it includes all patch updates and bug fixes.

Be aware that with Docker you have to specify the IP address of the printer via the `IP` environment variable, because the Bonjour service discovery protocol uses multicast network traffic, which by default doesn't work in Docker.

You could however use Docker's [macvlan](https://docs.docker.com/engine/network/drivers/macvlan/) networking, this way you can use service discovery and the `NAME` environment variable.

All scanned files are written to the volume `/scan`, the filename can be changed with the `PATTERN` environment variable. For the correct permissions to the volume set the environment variables `PUID` and `PGID` to that of the user running the container (usually `PUID=1000` and `PGID=1000`).

When `WEBHOOK_URL` is set, scan events are sent best-effort: a single POST per event, and failures are logged. Set `WEBHOOK_PAYLOAD=minimal` when the receiver is not on your network: the event then carries no scanner IP, no printer destination label and no local file path.

#### Docker Environment Variables

List of supported environment variables and their meaning, or correspondence with [command-line flags](#cli-options):

| Environment Variable          | Description                                                                                                   | Corresponding CLI Flag or Notes                                               |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `CMDLINE`                     | Additional command-line flags added at the end of the command                                                 | Set to `-D` to enable debug logs                                              |
| `DIR`                         | Directory to use                                                                                              | `-d` / `--directory`                                                          |
| `ESCL_CERT_FINGERPRINT`       | SHA-256 fingerprint of the printer's eSCL HTTPS certificate; when unset, the self-signed certificate is accepted with a warning |                                                                               |
| `IP`                          | IP address for the program                                                                                    | `-a` / `--address`                                                            |
| `KEEP_FILES`                  | If set, scanned files are not deleted after uploading to Paperless-ngx or Nextcloud                           |                                                                               |
| `POST_COMMAND_PDF`            | Command run on every generated PDF before it is uploaded or cleaned up (e.g. a Ghostscript PDF/A conversion)  | `--post-command-pdf`                                                          |
| `POST_COMMAND_IMAGE`          | Command run on every delivered image page before it is uploaded or cleaned up                                 | `--post-command-image`                                                        |
| `POST_COMMAND_TIMEOUT`        | Fallback timeout in milliseconds for those commands when the flag or the config file sets none                | `--post-command-timeout`                                                      |
| `LABEL`                       | Label to set on the device's display as a scan target                                                         | `-l` / `--label`                                                              |
| `NAME`                        | Name of the device to lookup for on the network                                                               | `-n` / `--name`                                                               |
| `ADD_EMULATED_DUPLEX`         | Enable emulated duplex scanning, with optional assembly mode (default: document-wise)                         | `--add-emulated-duplex [mode]`                                                |
| `NEXTCLOUD_PASSWORD`          | Password of Nextcloud user (either this or `NEXTCLOUD_PASSWORD_FILE` is required; file takes precedence)      |                                                                               |
| `NEXTCLOUD_PASSWORD_FILE`     | File containing Nextcloud user password (either this or `NEXTCLOUD_PASSWORD` is required; takes precedence)   | Example: `./nextcloud_password.secret` (preferred for Docker Compose secrets) |
| `NEXTCLOUD_UPLOAD_FOLDER`     | Upload folder for documents or images (user must have write permission; defaults to `scan` if not set)        |                                                                               |
| `NEXTCLOUD_URL`               | Nextcloud URL                                                                                                 | Example: `https://nextcloud.example.tld`                                      |
| `NEXTCLOUD_USERNAME`          | Nextcloud username                                                                                            |                                                                               |
| `PAPERLESS_POST_DOCUMENT_URL` | Paperless-ngx post document URL (if provided with token, a PDF is uploaded)                                   | Example: `http://<paperless-host>:<port>/api/documents/post_document/`        |
| `PAPERLESS_TOKEN`             | Paperless-ngx API token (either this or `PAPERLESS_TOKEN_FILE` is required; file takes precedence)         | Example: `xxxxxxxxxxxx...`                                                    |
| `PAPERLESS_TOKEN_FILE`        | File containing paperless-ngx API token (either this or `PAPERLESS_TOKEN` is required; takes precedence) | Example: `./paperless_token.secret` (preferred for Docker Compose secrets)    |
| `PATTERN`                     | Pattern to use                                                                                                | `-p` / `--pattern`                                                            |
| `PRINTER`                     | Select a printer declared in the mounted configuration file (one container per printer for multi-printer files). When set, the entrypoint no longer forces `-d /scan`. | `--printer` |
| `TARGET`                      | Restrict the run to one target (label) declared in the mounted configuration file. When set, the entrypoint no longer forces `-d /scan`. | `--target` |
| `PGID`                        | ID of the group that will run the program                                                                     |                                                                               |
| `PUID`                        | ID of the user that will run the program                                                                      |                                                                               |
| `RESOLUTION`                  | Resolution setting                                                                                            | `-r` / `--resolution`                                                         |
| `FORMAT`                      | Image format setting                                                                                          | `-f` / `--image-format`                                                       |
| `MODE`                        | Scan mode setting                                                                                             | `--mode`                                                                      |
| `PAPER_ORIENTATION`           | Paper orientation: portrait (default) or landscape. Applied to `PAPER_SIZE` only.                             | `--paper-orientation`                                                         |
| `TEMP_DIR`                    | Temporary directory                                                                                           | `-t` / `--temp-directory`                                                     |
| `S3_URL`                      | S3-compatible endpoint URL                                                                                    | `--s3-url`                                                                    |
| `S3_REGION`                   | S3 region used for request signing (default `us-east-1`)                                                      | `--s3-region`                                                                 |
| `S3_ACCESS_KEY_ID`            | S3 access key id                                                                                              | `--s3-access-key-id`                                                          |
| `S3_SECRET_ACCESS_KEY`        | S3 secret access key (either this or `S3_SECRET_ACCESS_KEY_FILE` is required; file takes precedence)          |                                                                               |
| `S3_SECRET_ACCESS_KEY_FILE`   | File containing the S3 secret access key (preferred for Docker Compose secrets)                               | Example: `./s3_secret.secret`                                                 |
| `S3_BUCKET`                   | S3 bucket to upload scans into                                                                                | `--s3-bucket`                                                                 |
| `S3_PREFIX`                   | Folder (prefix) inside the bucket (default bucket root)                                                       | `--s3-prefix`                                                                 |
| `S3_FORCE_PATH_STYLE`         | Force path-style addressing (required for MinIO, Cloudflare R2, Wasabi...)                                    | `--s3-force-path-style`                                                       |
| `S3_SESSION_TOKEN`            | S3 session token for temporary credentials                                                                    | `--s3-session-token`                                                          |
| `WEBHOOK_URL`                 | Webhook URL to POST scan events to (JSON with an idempotency-key header, best-effort delivery)                             | `--webhook-url`                                                               |
| `WEBHOOK_AUTH`                | Auth scheme: `none`, `hmac`, `bearer` or `basic` (default: inferred from the credentials)                     | `--webhook-auth`                                                              |
| `WEBHOOK_AUTH_HEADER`         | Header name carrying the HMAC signature (default `x-webhook-signature`)                                       | `--webhook-auth-header`                                                       |
| `WEBHOOK_SECRET`              | HMAC-SHA256 signing secret (either this or `WEBHOOK_SECRET_FILE` is required; file takes precedence)          |                                                                               |
| `WEBHOOK_SECRET_FILE`         | File containing the signing secret (preferred for Docker Compose secrets)                                     | Example: `./webhook_secret.secret`                                            |
| `WEBHOOK_TOKEN`               | Bearer token sent as `Authorization: Bearer`                                                                  | `--webhook-token`                                                             |
| `WEBHOOK_USERNAME`            | Basic auth username sent as `Authorization: Basic`                                                            | `--webhook-username`                                                          |
| `WEBHOOK_PASSWORD`            | Basic auth password for `WEBHOOK_USERNAME`                                                                    | `--webhook-password`                                                          |
| `WEBHOOK_PAYLOAD`             | Event profile: `full` (default) or `minimal` (no scanner IP, destination label or local path)                 | `--webhook-payload`                                                           |

**Additional Notes:**

- The name shown on the printer’s display is the hostname of the Docker container, which defaults to a random value. You can override it by setting the `hostname` or using the `LABEL` environment variable.

- To enable debug logs set the environment variable `CMDLINE` to `-D`

- `PRINTER` and `TARGET` select entries from a configuration file mounted in the container (for example `-v ./config:/app/config:ro`, or `NODE_CONFIG_DIR` pointing at another directory). With either variable set, the entrypoint no longer adds the default `-d /scan`, so each target uses the `directory` from the file; an explicit `DIR` still overrides it for the whole run. Without these variables the container behaves exactly as before and writes to `/scan`. The environment variables cannot describe several printers: run one container per printer, each with its own `PRINTER`. When the mounted file declares `printers` or `targets`, remove `IP`, `NAME` and `LABEL` from the container environment: the address and the labels come from the file, and keeping them is rejected at startup instead of silently overriding the file. `TARGET` is only accepted by `listen`, `single-scan` and `adf-autoscan`.

#### Example for Docker

To build a local Docker image from this repo:

```sh
git clone https://github.com/manuc66/node-hp-scan-to.git
cd node-hp-scan-to
docker build . -t node-hp-scan-to
docker run -e IP=192.168.0.5 -e PGID=1000 -e PUID=1000 --hostname myComputer node-hp-scan-to
```

#### Example for Docker Compose

Create the following `docker-compose.yml` file into this directory:

```yml
services:
  node-hp-scan-to:
    image: docker.io/manuc66/node-hp-scan-to:latest
    restart: unless-stopped
    hostname: node-hp-scan-to
    environment:
      # REQUIRED - Change the next line to the IP address of your HP printer/scanner:
      - IP=192.168.0.5
      # Name that your container will appear as to your printer:
      - LABEL=node-hp-scan-to
      # Set the timezone, such as "Europe/London":
      - TZ=UTC
      # Set the created filename pattern:
      - PATTERN="scan"_dd-mm-yyyy_hh-MM-ss
      # Run the Docker container as the same user ID as the host system:
      - PGID=1000
      - PUID=1000
      # Optional - enable autoscanning a document when loaded into the scanner:
      # - MAIN_COMMAND=adf-autoscan
      # If you need to pass additional configuration flag use the CMDLINE env, thy will be appened to the
      # - CMDLINE=--debug --pdf
      # If using Paperless-ngx, you can use its API to upload files:
      # - PAPERLESS_POST_DOCUMENT_URL=http://<paperless-host>:<port>/api/documents/post_document/
      # - PAPERLESS_TOKEN= xxxxxxxxxxxx...
    volumes:
      - ./scan:/scan
```

Then run `docker-compose up -d`

### Run with Kubernetes

Apply the following manifest (the `PersistentVolumeClaim` must also be deployed beforehand):

```yml
apiVersion: apps/v1
kind: Deployment
name: hp-scan-to
spec:
  replicas: 1
  selector:
    matchLabels:
      app.kubernetes.io/name: hp-scan-to
  template:
    metadata:
      labels:
        app.kubernetes.io/name: hp-scan-to
    spec:
      containers:
        - image: manuc66/node-hp-scan-to:master
          name: hp-scan-to
          env:
            - name: IP
              value: 192.168.0.5
            - name: PATTERN
              value: '"scan"_dd.mm.yyyy_HHMMss'
            - name: PGID
              value: "1000"
            - name: PUID
              value: "1000"
            - name: LABEL
              value: scan
            - name: DIR
              value: /scans
            - name: TZ
              value: Europe/London
          resources:
            limits:
              memory: 256Mi
            requests:
              cpu: "0"
              memory: 64Mi
          volumeMounts:
            - mountPath: /scans
              name: incoming-scans
      restartPolicy: Always
      volumes:
        - name: incoming-scans
          persistentVolumeClaim:
            claimName: incoming-scans
```

### Paperless-ngx

There are two ways to get scans into Paperless-ngx.

**Through the API.** Point the app at the Paperless upload endpoint and give it a token:

```sh
npx node-hp-scan-to -a 192.168.0.5 \
  --paperless-post-document-url https://paperless.example.tld/api/documents/post_document/ \
  --paperless-token-file /run/secrets/paperless_token
```

Each scan is uploaded to Paperless' `post_document` endpoint — no shared folder required. How a multi-page scan is turned into documents is controlled by:

| Options                                        | Result                                    |
| ---------------------------------------------- | ----------------------------------------- |
| *(none)*                                       | one image document per page               |
| `--paperless-always-send-as-pdf-file`          | one PDF document per page                 |
| `--paperless-group-multi-page-scan-into-a-pdf` | a single PDF document for the whole scan  |

The upload does not go through Paperless' `consume` folder, so Paperless' **`preconsume` and `postconsume` scripts do not run** on documents uploaded this way.

**Through the consume folder.** Share Paperless' `consume` directory (SMB, FTP…) and point `--directory` at it. The files are ingested like any other drop and the `preconsume`/`postconsume` scripts *do* run — at the price of a shared folder.

`--keep-files` keeps the local copy after a successful upload. Document splitting (barcode/separator pages), duplicate detection, OCR and blank-page removal are Paperless features or scripts, not options of this app.

### Configure

Settings can live in a JSON file instead of CLI flags. The file is read with the [`config`](https://www.npmjs.com/package/config) package; the shipped default is `config/default.json`, standalone binaries look for a `config` folder next to the executable, and `NODE_CONFIG_DIR` overrides the location.

```json
{
  "name": "Officejet 6500 E710n-z",
  "directory": "/var/lib/node-hp-scan-to/scans",
  "pattern": "scan_yyyy-mm-dd_HHMMss",
  "resolution": 300,
  "mode": "Gray",
  "paper_size": "Letter",
  "add_emulated_duplex": true,
  "emulated_duplex_assembly_mode": "document-wise",
  "paperless_post_document_url": "https://paperless.example.tld/api/documents/post_document/",
  "paperless_token_file": "/run/secrets/paperless_token",
  "keep_files": false
}
```

Keep your own settings out of the tracked file: `config/local.json` is read on top of `config/default.json` and is ignored by git, so personal values (device address, output directory, credentials) are never committed. To keep the file outside the checkout altogether, point `NODE_CONFIG_DIR` at another directory — that is what the standalone binaries do with the `config` folder next to the executable.

Precedence, highest first: **CLI flag → config file → built-in default**. (The Docker image's environment variables are translated into CLI flags by its entrypoint, so from the app's point of view they are flags; `CMDLINE` is appended last and therefore wins over them.)

Keys and types are validated at startup against [`src/type/FileConfig.ts`](src/type/FileConfig.ts). `paper_size` and `paper_dim` are mutually exclusive, as are `width`/`height` and `paper_size`/`paper_dim`.

**Several destinations and printers.** The flat layout above still describes one printer with one pipeline. To register several labels, share a pipeline, or serve several printers from one file, add `targets`, `profiles`, `defaults` and `printers`:

```json
{
  "defaults": { "resolution": 300, "pattern": "scan_yyyy-mm-dd_HHMMSS" },

  "profiles": {
    "paperless": {
      "extends": "default",
      "mode": "Gray",
      "paperless_post_document_url": "https://paperless.example.tld/api/documents/post_document/",
      "paperless_token_file": "/run/secrets/paperless_token"
    },
    "archive": {
      "extends": "default",
      "directory": "/mnt/archive",
      "keep_files": true
    }
  },

  "printers": {
    "officejet": {
      "ip": "192.168.0.5",
      "targets": {
        "Paperless": { "profile": "paperless" },
        "Archive locale": { "profile": "archive" },
        "Paperless duplex": {
          "profile": "paperless",
          "duplex": "emulated",
          "assembly_mode": "document-wise"
        }
      }
    }
  }
}
```

- The targets of a printer are the labels shown on its screen; each one selects a `profile`, which holds the scan settings, output directory, delivery integrations, retention and post-commands. `duplex: "emulated"` (with an optional `assembly_mode`) registers the emulated-duplex label, replacing `add_emulated_duplex`.
- `defaults` applies to every profile. A profile can inherit another with `extends` (here `default` is the implicit profile built from the top-level scan keys) and unset an inherited value with `null`, which is how a local-only pipeline can extend a Paperless one.
- `printers` replaces the flat device keys: put `ip`/`name`, `prefer_escl` and the polling intervals in each printer entry. A top-level `targets` block declares the labels of the single implicit printer.
- Select what a run uses: `--printer <id>` on any command, `--target <label>` on `listen`, `single-scan` and `adf-autoscan`. With several printers, run one process per printer (the Docker image does that with the `PRINTER` environment variable). A missing selector is only accepted when the choice is unambiguous; otherwise the error lists the configured ids or labels.
- `config resolve` prints the effective configuration, after `defaults`, `extends` and `null`, with secret values redacted. Use it to check what a target really inherited, or when reporting an issue:

```sh
npx node-hp-scan-to config resolve
npx node-hp-scan-to config resolve --printer officejet --target "Archive locale"
```

#### One configuration file or one per printer

A single file declaring `printers`, `profiles` and `defaults` is the recommended layout when one person manages the printers and they share delivery targets or credentials: the Paperless/S3/webhook settings are written once, and `--printer <id>` selects the instance to run. The file is shared; the processes are not — still one process per printer.

Keep one flat file per printer (the historical layout, without `printers`) when:

- different people administer the printers, or their secrets must not share the same file permissions;
- a change to one printer must never be able to break another one at restart;
- the shared file becomes hard to read, or a printer needs instance-specific overrides that do not belong in a shared profile.

Both layouts run with one process per printer. Validate a change with `config resolve` before restarting (and in CI), then restart one instance at a time.

Shared file, one systemd instance per printer:

```ini
# /etc/systemd/system/node-hp-scan-to@.service
[Service]
Environment=NODE_CONFIG_DIR=/etc/node-hp-scan-to
ExecStart=/usr/bin/node-hp-scan-to listen --printer %i
Restart=always
RestartSec=5
```

```sh
systemctl enable --now node-hp-scan-to@officejet node-hp-scan-to@deskjet
```

Separate file per printer, each instance with its own `NODE_CONFIG_DIR`:

```ini
# /etc/systemd/system/node-hp-scan-to@.service
[Service]
Environment=NODE_CONFIG_DIR=/etc/node-hp-scan-to/%i
ExecStart=/usr/bin/node-hp-scan-to listen
Restart=always
RestartSec=5
```

Here `/etc/node-hp-scan-to/officejet/default.json` is a flat configuration file for that printer (no `printers` block), and `local.json` in the same directory stays private to that instance. With a shared file, per-printer overrides belong in the printer entry or a profile, because `local.json` applies to every instance. In Docker Compose, use the same split: one service per printer, either mounting the shared configuration and setting `PRINTER`, or mounting a per-service directory.
## Code signing policy

Free code signing provided by [SignPath.io](https://about.signpath.io), certificate by [SignPath Foundation](https://signpath.org).

- **Authors and reviewers**: [manuc66](https://github.com/manuc66). Changes from anyone else go through a pull request reviewed by a maintainer before merge.
- **Approvers**: [manuc66](https://github.com/manuc66). Every signing request is approved manually before a release is signed.

Windows installers (`setup-node-hp-scan-to-v*.exe`) are the only artifacts signed with Authenticode. They are built by the `Publish` workflow from this repository, and only that CI-built installer is submitted to SignPath; the private key stays in SignPath's hardware security module and is never available to the project. The certificate is issued by SignPath Foundation, so releases ship the installer unsigned until it is issued. Linux, macOS and npm artifacts are not Authenticode-signed.

This program does not transfer any information to other networked systems unless specifically requested by the user or the person installing or operating it. It sends no telemetry or analytics and contacts no project-operated server. Precisely:

- `discover`, and `-n/--name` when resolving a printer by name, browse mDNS/Bonjour services with multicast DNS on the local network (UDP 5353);
- the printer is then contacted directly over HTTP or HTTPS. An address passed with `-a/--address` is used as given, so it may be on another subnet, behind a VPN, or any other address reachable from the host — it is not restricted to the local network;
- scans are uploaded only to the targets explicitly configured (Paperless-ngx, Nextcloud, S3, webhook), and post-processing runs only the command configured.

See [Scope and Limitations](#scope-and-limitations) and the Linux networking notes above for the exact ports and endpoints.

## Troubleshooting

**The printer no longer lists the app as a destination.** HP devices sometimes drop a registered target. Restart the app; if the entry is stale on the printer, clear the registrations and let the app register itself again:

```sh
npx node-hp-scan-to clear-registrations --address 192.168.0.5
```

Prefer `-n/--name` over `-a/--address` so a changed DHCP lease does not break the link; `discover` lists the devices currently reachable.

**Nothing shows up in "Scan to Computer".** In Docker, discovery over multicast does not work on the default network, so the app cannot register itself: pass the printer IP (`IP`/`--address`), or attach the container to a [macvlan network](#run-with-docker) and use `NAME`.

**Scans land in `/tmp`.** No output directory was configured — set `-d/--directory` (or `DIR`). The Docker image defaults to `/scan`.

**Permission denied when writing scans.** In Docker, set `PUID`/`PGID` to the owner of the mounted volume.

**Scan fails with "the connection to the computer was lost" / hangs after "ADF status: Loaded".** The legacy (non-eSCL) scan path talks to the printer's scan service on TCP 8080 in addition to port 80. A firewall that only allows port 80 lets registration succeed but blocks job creation, leaving the connection in `SYN-SENT`. Open TCP 8080 (in addition to 80) from the service host to the printer.

**Something else.** Re-run with `-D/--debug` and attach the log to the issue; `LOG_FORMAT=json` produces structured lines for aggregators.

## Build Source Code

How to build and run the project's source code:

```sh
git clone https://github.com/manuc66/node-hp-scan-to.git
cd node-hp-scan-to
pnpm install
pnpm build
# Start the program with the printer's IP address:
node dist/index.js -a 192.168.1.5
# Or start it with the name of the printer:
# node dist/index.js -n "Officejet 6500 E710n-z"
```

### Debugging

I'm using Visual Studio Code to debug this application, so instead of running `tsx`, just run `code .` and press F5 to start debugging.

You may want to set your printers ip or name in `.vscode/launch.json`

## Reverse Engineering

- [Capturing the HP driver network traffic in the clear](protocol_doc/capture/README.md) — how the driver/printer exchanges (including HTTPS) are reverse-engineered: native Windows with mitmproxy (IP redirection) and Linux/Wine with the GnuTLS keylog.
- [Protocol documentation](protocol_doc/HP%20Officejet%206500%20E710n-z.md) — the reverse-engineered proprietary HP protocols.
- [eSCL protocol documentation](protocol_doc/HP%20PageWide%20Pro%20477dw%20MFP.md).

## 💖 Support this project

Thank you so much to everyone who has already supported this project! Your generosity is greatly appreciated, and it motivates me to keep improving and maintaining this project.

If this project has helped you save money or time, or simply made your life easier, you can support me by buying me a cup of coffee:

- [![Support via PayPal](https://cdn.rawgit.com/twolfson/paypal-github-button/1.0.0/dist/button.svg)](https://www.paypal.me/manuc66)
- Bitcoin — You can send me bitcoins at this address: `33gxVjey6g4Beha26fSQZLFfWWndT1oY3F`

Thank you for your support!

## 🙏 Special Thanks

A special thank you to [JetBrains](https://www.jetbrains.com/) for supporting this project with a free license for their amazing development tools. Their support helps make this project possible.

## License

[![FOSSA Status](https://app.fossa.com/api/projects/git%2Bgithub.com%2Fmanuc66%2Fnode-hp-scan-to.svg?type=large)](https://app.fossa.com/projects/git%2Bgithub.com%2Fmanuc66%2Fnode-hp-scan-to?ref=badge_large)

All product names, logos, and brands are property of their respective owners. HP and Hewlett-Packard are trademarks of HP Inc. All company, product, and service names used in this project are for identification purposes only. Use of these names does not imply any affiliation or endorsement.

[All projects](https://manuc66.github.io/) ·
[Source on GitHub](https://github.com/manuc66/node-hp-scan-to) ·
[npm](https://www.npmjs.com/package/node-hp-scan-to) ·
[Docker Hub](https://hub.docker.com/r/manuc66/node-hp-scan-to) ·
MIT
