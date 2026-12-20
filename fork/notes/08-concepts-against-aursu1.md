# 08 — The concept pages against kes aursu.1

Date: 2026-12-20. Docs audit, step K1b: the seven pages under
`content/concepts/` against `kes` `2025-03-12T09-35-18Z.aursu.1`.

## How it was checked

All live runs used the image `ghcr.io/aursu/kes:2025-03-12T09-35-18Z.aursu.1`
in throwaway containers on the build host. Certificates were made with
`kes identity new`.

- **Server API.** KES ran with a configuration file, an fs keystore, an
  admin certificate and a client certificate bound to `my-policy`.
  - The page's 20 sample requests were run as printed, with curl 8.24.0,
    against that server.
  - Every endpoint was then called again in a working order, as admin and
    as the client.
  - Request and response types come from `internal/api`, and the routes
    and methods from `state.go`.
- **Policies.** The client created `my-key2` (allowed) and `other` (403).
  It also created `my-key-internal` under
  `deny: /v1/key/*/my-key-internal*`: 200. The cause is the policy matcher,
  `match` in kms-go `v0.3.1`, `policy.go:136`. A rule ending in `*` is a
  prefix, and any other rule must match exactly.
- **TLS proxy.** The page's NGINX tutorial ran with nginx 1.31.11 in front
  of KES, with `tls.proxy` set. The KES CLI went through it with a client
  certificate.
  - Every request was refused with 403, and the KES debug log said
    "identity not found" with the forwarded header present.
  - `tls.proxy` is read into `kesconf.File` (`TLS.Proxies`,
    `ForwardCertHeader`) and used nowhere else. This dates from upstream
    `2023-11-09T17-35-47Z` (#414).
- **Logs.**
  - `kes log` received nothing while keys were being created, and
    `/v1/log/audit` streamed 0 bytes over 8 s.
  - The server's stdout had the events.
  - Defaults come from `parseLogLevel` (`kesconf/config.go:704`): empty
    means `INFO`.

## What

- **Concepts overview.**
  - **Client certificates.** `tls.auth` unset or `off` means
    `RequireAnyClientCert` (`kesconf/config.go:258`): any client
    certificate is accepted, its issuer unchecked. Only `auth: on`
    requires a trusted CA. The page said the opposite, and told readers to
    use `--auth=off`, a flag the server ignores.
  - **Policy rules** are exact paths or prefixes, not globs. A warning
    says that a deny rule with `*` in the middle denies nothing. The
    example's deny rule is rewritten as three prefix rules.
  - **Errors.** "prohibited by policy" is
    `not authorized: insufficient permissions` (403).
  - **`root` identity.** It is the `admin.identity` of the configuration
    file. The `--root` flag no longer exists.
  - Broken `Server-API` relrefs and typos are fixed.
- **Server API.**
  - Import takes `key` and `cipher` (`internal/api/request.go:8`). Without
    `cipher`, the server answers 406.
  - New "Describe Key" section (`/v1/key/describe`).
  - HMAC is `/v1/key/hmac/<name>` with a base64 message; the sample had no
    URL.
  - Describe Policy called the identity path.
  - `/v1/log/error/` with a slash is 404.
  - Encrypt was described as "Decrypts".
  - The overview listed `/ready` and linked `#describe-odentity`.
  - `keystore_latency` is in microseconds (`response.go:28`).
  - The `kes_system_*` metrics were missing.
  - Responses updated to the live ones: policy read has `name`,
    `created_*`; identity describe has no `admin: false`; self describe has
    no `policy` for the admin.
  - Two cautions record what aursu.1 does: self describe answers 404 to
    every identity but the admin (`server.go:1091`, `req.Resource` for
    `req.Identity`), and the log streams deliver nothing.
- **Anchors.** Five in-page links used capitalized anchors (`#Version`,
  `#Policy-API`, `#Security-Implications`, `#Best-Practices`) that Hugo
  writes in lower case.
- **Logging.**
  - Both logs are on by default at `INFO`. Levels are `DEBUG`, `INFO`,
    `WARN`, `ERROR`, plus `on`/`off`.
  - The format is slog `key=value`; the sample is a live audit line.
  - A caution that `kes log` gets nothing in aursu.1.
  - The SDK link is `kms-go/kes`.
- **Monitoring.** The `kes identity new` output is described as it is now,
  with the 720h default expiry. `SIGHUP` reloads the configuration.
- **KMS migration.** `--to`, a quoted pattern, `kes ls`, the
  `MINIO_KES_*` variables, and the fork's issues instead of
  `hello@min.io`.
- **TLS proxy.**
  - A warning at the top: not supported in aursu.1, for the reason above.
  - The rest is corrected for when it works again:
    - the admin identity;
    - no policy-write scenario (that API is gone);
    - `http2 on`;
    - `proxy_ssl_verify`;
    - TLS 1.2 accepted;
    - `MINIO_KES_*`;
    - `kes ls --policy`.
- **Environment variables.**
  - The fallback order of `MINIO_KES_SERVER` (`internal/cli/env.go`).
  - New `MINIO_KES_KEY_FILE` and `MINIO_KES_CERT_FILE`.

## Not changed

- **Code, for a KES release** (aursu/minio-kes backlog, a plan for aursu.2
  on Alexander's word):
  1. reject policy rules with `*` anywhere but the end;
  2. apply `tls.proxy` again;
  3. self describe by `req.Identity`;
  4. feed the log streams of the API.
  When they ship, the cautions go.
- `content/tutorials/configuration.md` has the same mid-path `*` rules;
  step K1c.
