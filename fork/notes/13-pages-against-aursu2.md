# 13 — The pages brought to kes aursu.2

Date: 2026-12-23. KES `2025-03-12T09-35-18Z.aursu.2` fixed or refused what
notes 07–10 had marked on the pages as "in KES aursu.1 …". This change
removes those cautions and says what aursu.2 does.

## How it was checked

Every new statement was checked against the aursu.2 code (tag
`2025-03-12T09-35-18Z.aursu.2` of aursu/minio-kes, its notes 04–09). The
samples are real output of the released binary on the build host, in a
throwaway container: a server with an `fs` key store, an admin and one
identity of a policy `my-app`, read with `curl` and `kes log`.

## Changes

- **Sample config** (`_includes/server-config.md`): the YAML is
  `server-config.yaml` of the tag, as it is (the repository's #11 brought
  it to aursu.2). The `tls.proxy` block is gone: the sample says it is
  refused.
- **Logging, `kes log`, the server API (audit and error log)**: the streams
  deliver events. They do so at the levels of `log.audit` and `log.error`
  (with `off` a stream stays empty); audit events are written for a key
  created, imported or deleted, not for every request; `response.time` is
  in nanoseconds; a client 1024 events behind, or one whose connection does
  not take an event within 10 seconds, is disconnected. The samples are
  real events; the old `kes log` sample showed audited decrypts, which the
  server never audits.
- **Configuration tutorial**: the `unused` default (`30s`) replaces the
  caution; a rule with `*` before its end is refused, with the error text;
  `keys` creates the keys at start and on reload, with a caution for
  several servers on one key store; the `log` section also sets the levels
  of the streams; a TLS proxy is not supported.
- **Self describe** (server API): the caution is gone; samples for the
  admin and for an identity of a policy (`policy` is the name, `allow` and
  `deny` the rules).
- **`/v1/status`**: `keystore_latency` is in milliseconds (the page said
  microseconds); the sample is from aursu.2.
- **TLS Proxy page**: a configuration with `tls.proxy.identities` does not
  start, with the error text; the rest of the page is upstream's earlier
  design.
- **`kes server`**: `--dev` listens on `127.0.0.1:7373`, with a line on
  `--addr 0.0.0.0:7373` for a container; the `--dev` banner is aursu.2's.
- **`kes update`**: the example of a specific version is aursu.2; the
  downgrade example keeps aursu.1.
- **Integrations**: the `cache` row gives the `unused` default; the KES
  image is aursu.2.

## Not changed

- The MinIO image in the Azure and Google Cloud pages
  (`RELEASE.2026-12-18T14-49-06Z.aursu.18`) is not part of this release.
