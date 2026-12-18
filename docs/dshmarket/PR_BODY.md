Add [HattabbI4/dsh-peak-notify](https://github.com/HattabbI4/dsh-peak-notify) to the DeepSeek Harness plugin catalog.

- Warns before a user request runs during DeepSeek peak hours and can postpone it until the peak ends, resume it automatically, or stop it. Settings cover the schedule, Chinese public holidays, display time zone, warnings, and post-peak behavior; the UI is English and Russian.
- Declares `dsh.bundle` in `package.json` with `cordis.patch.yml`; no runtime dependencies and no build scripts.
- Published on npm as [`dsh-peak-notify`](https://www.npmjs.com/package/dsh-peak-notify) `1.1.1`, released through GitHub Actions with provenance; `repository` points back to this repository.
- Screenshots are declared in `screenshots.json`; category is `notify`.
- Install verified in a clean DSH 0.3.0-rc.3 profile from npm, from `github:HattabbI4/dsh-peak-notify`, and from the release tarball.
