# support.cec.direct

The CEC Support website: a static, visual tour of the desktop app on the shared
CEC design system. Keep customer-facing copy brief; show the controls.

- **Get help** walks through the Overview, a technician’s access request and a
  chat with active screen control. Customers can choose **Disconnect & forget**
  to end the session and revoke access.
- **Security** opens on the Updates screen where customers can check the running
  MyOwnMesh version. **How it works** shows a diagram of hybrid key exchange on
  compatible desktop data channels.
- **Performance** compares the compact AllMyStuff and System views and shows
  the expanded dashboard.
- **Toolbox** shows a low-storage warning, repairs, a completed scan, desktop
  tools and system utilities.
- **Hardware KVM** pairs product photos with the app's claim, management and
  approval screens. Product cards link to the store for current pricing.

The support flow uses a nine-digit number on a private mesh. Preview controls
only switch examples or enlarge screenshots. They never connect to a computer
or run repairs.

## Content sources

The Get help tour uses the CEC Support frontend at `89cc702` with AllMyStuff
`v0.5.0`. The Updates, Performance, Toolbox and Hardware KVM screenshots use
CEC Support 0.3.2 (`b496ea8`) with AllMyStuff `v0.5.5` on Windows. All five
tours use the app's own UI with simulated Tauri responses.
Keep the preview labels visible and use fictional identities, messages, support
numbers and hardware readings for future captures.

The support steps use 936 px wide windows fitted to each view and a 420 × 510
narrow window captured at 1.5× pixel density. Phones also get narrow captures
of Updates, Toolbox and Hardware KVM so labels stay readable.
Opening a preview shows the desktop image with a full-size option. Keep
firmware-dependent KVM controls qualified. Only some models have Wi-Fi.

## Local development and validation

Run `just dev` to serve the site, or `python -m http.server 8000`.
Run `just check` or `just build` (both use `python scripts/check_site.py`).
Preview desktop and narrow mobile widths. Check the support steps, image zoom,
Performance scopes, Toolbox categories, keyboard focus and download links.

The page has no build step or third-party UI runtime. Without JavaScript, all
preview panels remain visible and downloads open GitHub's latest-release page.
With JavaScript, download links show the latest Windows installer and published
Linux packages. Linux links appear independently as each architecture and format
is uploaded. Preview transitions never autoplay.
Reduced-motion preferences disable smooth scrolling and transitions.

The Linux card recommends one command, visible even without JavaScript.

```sh
curl -fsSL https://support.cec.direct/install.sh | sh
```

It uses the Debian package when APT and dpkg are available and otherwise
installs the AppImage for the current user. Append `-s -- --appimage` after
`sh` to force the AppImage. Manual downloads remain in the same card.

`install.sh` uses the same public GitHub release. It verifies the asset's SHA-256
digest before handing the `.deb` to APT or placing the AppImage in `~/.local/bin`.
Run `sh -n install.sh` and `python3 scripts/test_install.py` on Linux to check
the installer against stubbed downloads and package-manager calls.

## Files

- `index.html`: page content and accessible SVG icons.
- `assets/site.css`: responsive page styles.
- `assets/site.js`: preview selectors and installer link resolution.
- `install.sh`: Linux terminal installer served at `/install.sh`.
- `ds/cec/`: shared tokens and self-hosted fonts. Do not edit the tokens here.
- `assets/support-*.png`, `assets/performance-*.png`, `assets/toolbox-*.png` contain app screenshots with example data.
- `assets/kvm-claim*.png`, `assets/kvm-linked*.png` and `assets/kvm-request*.png` show the app. The other KVM images are product photos.
- `favicon.*`, `apple-touch-icon.png`, `assets/cec-logo.png`: brand assets.

## Deploy

GitHub Pages deploys from `main`, folder `/root`. The custom domain is configured
in the repository's Pages settings.
