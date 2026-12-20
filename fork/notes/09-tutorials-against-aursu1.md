# 09 — The tutorials and the sample config against kes aursu.1

Date: 2026-12-20. Docs audit, step K1c (first part): the six pages under
`content/tutorials/` and `content/_includes/server-config.md` against `kes`
`2025-03-12T09-35-18Z.aursu.1`. The seven pages under
`content/integrations/` are the next part.

## How it was checked

All live runs used throwaway containers on the build host:

- `ghcr.io/aursu/kes:2025-03-12T09-35-18Z.aursu.1`;
- `ghcr.io/aursu/minio:RELEASE.2026-12-18T14-49-06Z.aursu.18`;
- `ghcr.io/aursu/mc:RELEASE.2026-12-15T01-27-25Z.aursu.9`;
- `curlimages/curl:8.24.0`.

Each check ran the page's commands as printed. Each result below is what
the server did.

- **Server flags.**
  - `kes server --mlock` and `--root` fail with "unknown flag".
  - `--auth off` prints a warning and is ignored.
- **`kes identity new`.**
  - `--ip` without `--key` and `--cert` fails: "'--ip' requires a private
    key and certificate file".
  - The output is now an API key, the identity, and the file names. The
    old three-line block is gone.
- **Config without `keystore`** (the Getting Started config): the server
  exits with `kesconf: no keystore specified`. The only in-memory mode is
  `--dev`, which listens on `0.0.0.0:7373`.
- **CLI against the self-signed server certificate.**
  - Without `-k`, the CLI fails with `x509: certificate signed by unknown
    authority`.
  - `kes key dek` prints one line of JSON.
- **Configuration page.**
  - The page's `api` example defines `/v1/ready` twice. The server refuses
    it: "mapping key "/v1/ready" already defined".
  - A missing `${MY_APP_IDENTITY}` stops the server. The page said it
    starts.
  - The `keys` section created nothing (`kes ls` was empty). It has been
    ignored since `0e49f95` (#403), first in `2023-10-24T20-26-51Z`.
  - `skip_auth` on `/v1/key/create/`: a `curl -X PUT` without a
    certificate created `open-key`. `initRoutes` (`state.go`) applies
    `skip_auth` to any route. The page said only four routes.
  - With no `log` section, audit events went to stdout: the default is
    `INFO`, not off.
  - The rule `/v1/key/*/*` granted nothing: 403 on create. This is the same
    matcher as in note 08.
  - After the edits, the new examples were run again:
    - `skip_auth` on `/v1/ready` and `/v1/status`: both answered 200
      without a certificate, and `/v1/metrics` answered 400.
    - The second policy table matched row by row, including decrypt with
      `my-key-internal` denied.
    - `audit: off` silenced the audit log.
- **Cache defaults.** `configureCache` (`cmd/kes/server.go:393`) sets
  `c.Expiry = 30s` when `ExpiryUnused` is zero, where it means
  `ExpiryUnused`. It came with upstream #460. This was read in the code,
  not measured.
- **KES for MinIO.** The page's whole flow ran: the KES config with
  `admin: disabled` and the `minio-*` policy, then MinIO with the page's
  `MINIO_KMS_KES_*` variables.
  - MinIO started and created `minio-default-key`
    (`cmd/common-main.go:1039`).
  - `mc admin kms key create`, `mc encrypt set sse-kms` and an upload all
    worked. `mc stat` showed `SSE-KMS (arn:aws:kms:minio-key-name)`.
  - Both keys passed `mc admin kms key status`.
- **SDK sample.** It was built and vetted with `golang:1.27.5` against
  `github.com/minio/kms-go/kes v0.3.1`.
- **Links.** Every external link on the four pages answers 200, including
  the anchor `#create-the-minio-environment-file`.

## What changed

- **Configuration.**
  - CLI variables are now `MINIO_KES_*`; the old names are still read.
  - The SDK sample uses `kms-go/kes` and `NewClientWithConfig`.
  - The server section:
    - a config file with `tls`, `admin`, and a `keystore` that is required;
    - `--addr` takes precedence over the config file;
    - `--cert`, `--key` and `--auth` are ignored, and `--root` is gone.
  - The API section:
    - a valid example;
    - API paths as in the overview;
    - a warning that `skip_auth` applies to any path.
  - The cache section:
    - `offline` is documented;
    - `any` is per key, not a clear-all;
    - a caution to always set `unused`.
  - The log section: real defaults, the level values, and the empty API
    streams.
  - The policy section:
    - rules are exact or prefix;
    - the error text is "not authorized: insufficient permissions";
    - per-operation deny rules;
    - `/v1/policy/describe` instead of `write`;
    - a warning on mid-path `*`.
  - Environment variable references: a missing variable stops the server.
  - The keys section: a warning that it has no effect.
  - The KMS section: a key store is required.
- **Getting Started.**
  - The setup stores keys on the filesystem. The config gets a
    `keystore`, and the diagram says "Key Store".
  - The `--dev` note: all interfaces, the API key, `MINIO_KES_API_KEY`.
  - The `$HOME` typo is fixed.
  - The real `identity new` output, with a note on the 30-day expiry.
  - `admin` rather than `policy` in step 4.
  - The `MINIO_KES_*` variables.
  - `-k` with a note.
  - JSON `dek` output.
  - SDK link.
- **Filesystem Keystore and KES for MinIO.**
  - `identity new` with `--key` and `--cert` and its real output.
  - No `--auth off`.
  - The mlock tip: `mlockall` at startup on Linux, no flag.
  - `MINIO_KES_*`, `-k`, JSON `dek`.
  - The relref and SDK links.
  - In KES for MinIO: the tab sentence (there are no tabs) and "the the".
- **systemd.**
  - `config.yml` in `ExecStart`, as in the text.
  - `APP_IDENTITY` must be set, for example with `Environment=`.
  - The `kes` user needs write access to the key store directory.
- **Sample config** (`_includes/server-config.md`):
  - TLS flags are ignored;
  - what `auth` off and on do;
  - `tls.proxy` is unused;
  - `skip_auth` applies to any path;
  - the rule grammar;
  - the policy `my-app-ops` uses APIs that exist;
  - the `unused` caution;
  - the log levels with a real audit line;
  - `keys` has no effect;
  - a key store is required;
  - `gemalto.keysecure.credentials.retry` is gone (the parser has no such
    field);
  - the Fortanix TLS comment is fixed.

## Not changed

- **`server-config.yaml` in aursu/minio-kes.** The include is a copy of it,
  and it has every error fixed here. It goes into the aursu.2 plan with the
  code items:
  - `configureCache` sets the wrong field;
  - the `keys` section is ignored;
  - `--dev` listens on `0.0.0.0` while its help says `127.0.0.1`;
  - `keystore.kes` is parsed and never used.
- **`content/integrations/*`.** All seven pages share the old tutorial
  template:
  - `identity new --ip` without files;
  - `--auth off` and `--mlock`;
  - `KES_*`;
  - the `root` field in the reference table;
  - `/v1/key/bulk/decrypt`;
  - the `keys` section;
  - `kes identity new --server` and `kes key derive`.
  This is the next part of K1c.
