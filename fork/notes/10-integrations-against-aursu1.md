# 10 — The integration pages against kes aursu.1

Date: 2026-12-20. Docs audit, step K1c, second part: the seven pages under
`content/integrations/` against `kes` `2025-03-12T09-35-18Z.aursu.1`. The
first part is note 09.

## How it was checked

The live runs used throwaway containers on the build host:

- `ghcr.io/aursu/kes:2025-03-12T09-35-18Z.aursu.1`;
- `hashicorp/vault:2.2.2`;
- `ghcr.io/aursu/minio:RELEASE.2026-12-18T14-49-06Z.aursu.18`;
- `ghcr.io/aursu/mc:RELEASE.2026-12-15T01-27-25Z.aursu.9`.

No cloud KMS was available, so the checks of the six cloud pages are
limited:

- **Every server config block, as printed.**
  - The blocks were cut out of the pages and given to `kes server`, with
    the referenced environment variables set and no network.
  - "Loads" means the server got past the YAML and `kesconf` checks. It then
    stopped at an empty required field, or when it reached for the key
    store.
- **Cloud permissions.** The permissions each page asks for were read
  against the calls in `internal/keystore/<provider>`.

The Vault page was run end to end against a Vault dev server.

## What the server did with the pages as printed

- **Every "YAML Overview" block (7 of 7)** failed with
  `yaml: unmarshal errors`. `my-app:` is indented under `minio-server`, so
  `allow` appears twice in one mapping. Behind that, each block had more:
  - `root: ${ROOT_IDENTITY}`: there is no `root` field, so the admin
    identity is missing;
  - Azure sets both `credentials` and `managed_identity`, which `kesconf`
    refuses;
  - Vault sets both `approle` and `kubernetes`, plus an empty `transit`
    key;
  - Fortanix has no `tls` or `policy`.
- **Tutorial configs.**
  - Fortanix: `yaml: did not find expected key`, from the indentation.
  - GCP and Thales (`root: disabled`) and Vault: `invalid admin identity`.
  - AWS loaded; it stopped when it reached Secrets Manager.
- **Commands.**
  - `kes identity new --server` fails with "unknown flag".
  - `kes key derive` does not exist; the command is `kes key dek`.
- **Podman example** (Azure, GCP): `server --auth --config=...` makes pflag
  take `--config=...` as the value of `--auth`. The server then starts
  without a config: `open : no such file or directory`.
- **Vault, step by step.**
  - `VAULT_ADDR='https://...'` against the dev server: "server gave HTTP
    response to HTTPS client". The dev server is plain HTTP.
  - The KES config pointed at `private.key` and `public.crt`, but the page
    makes `server.key` and `server.cert`.
  - The page's K/V v1 and v2 policies work: create, dek, ls and rm, with
    AppRole and the page's role options.
  - `kes key dek my-key-1` before any `key create` fails with `key does not
    exist`. The page never created the key.
  - The multi-tenant prefix policy without `list` breaks `kes ls`
    (`failed to list keys`). With `list` added, it works.
  - Transit with the K/V policy only fails with `failed to create key`.
    With `update` on `transit/encrypt/<key>` and `transit/decrypt/<key>` it
    works, and the stored value is a `vault:v1:` ciphertext.
  - `approle.retry` (and `gemalto ... retry`) is not a config field. The
    YAML decoder ignores it.
- **MinIO with the corrected `minio-server` policy** (fs key store):
  - MinIO started and created its default key;
  - `mc admin kms key create`, `key list` and `key status` worked;
  - so did `encrypt set sse-kms` and an upload (`SSE-KMS`).
- **Cloud permissions against the code.**
  - **GCP.** KES calls `CreateSecret`, `AddSecretVersion`,
    `AccessSecretVersion`, `DeleteSecret` and `ListSecrets`. The page listed
    `secrets.create`, `secrets.delete` and `secrets.get`: it was missing
    `versions.add`, `versions.access` and `secrets.list`, and `get` is
    unused.
  - **Azure.** Get, List, Set, Delete and Purge match the SDK calls.
  - **AWS.** The Secrets Manager actions match the code.
- **Links.**
  - The Wikipedia article "Secure by default" no longer exists. The
    Wikipedia API answers `missing`.
  - Azure Active Directory redirects to the Microsoft Entra ID page.

## What changed

- **All seven Configuration References.**
  - One corrected overview header:
    - `admin.identity`;
    - the `minio-server` and `my-app` policies at the right level;
    - no `/v1/key/bulk/decrypt` (no such API);
    - no copied `my-app-internal` denies in `minio-server`;
    - no `keys` section;
    - real log levels.
  - Each page keeps its own `keystore` section:
    - AWS: `.amazonaws.com`;
    - Azure: `managed_identity` commented out as the alternative;
    - Vault: `kubernetes` and `transit` commented out;
    - Thales: no `retry`.
  - A note that empty required fields stop the server.
  - The admin alternative names the cost.
  - Reference table:
    - `admin.identity` replaces `root`;
    - the `keys` row is gone;
    - `cache` gets the real defaults and the `unused` caution;
    - `log` gets the levels;
    - the `*.` typo is fixed.
  - Re-run, every block loads and stops only at an empty required field,
    or when it reaches the key store.
- **Tutorial steps** (the shared template):
  - `identity new` with `--key` and `--cert`, and its real output;
  - no `--server`;
  - no `--auth off` and no `--auth=off` notes;
  - the mlock tip as in note 09;
  - `MINIO_KES_*`;
  - `-k` explained;
  - JSON `dek`;
  - `dek` instead of `derive`;
  - `admin: identity: disabled` instead of `root: disabled`;
  - the duplicated server start in step 5 of GCP and Thales is removed;
  - the Fortanix config is re-indented;
  - no `$ ` prompts inside copy blocks.
- **Entrust:** the client authenticates with the API key it generated
  (`MINIO_KES_API_KEY`), not with client.crt and client.key, which that
  page never creates.
- **Podman** (Azure, GCP, Vault):
  - no `--auth`, no client variables on the server, no trailing `\`;
  - MinIO `aursu.18`;
  - the container count is fixed.
- **Vault:**
  - `http` for the dev server;
  - `server.key` and `server.cert` in the config;
  - the admin identity is the API key's;
  - the CLI uses the step-2 API key, because the server prints none outside
    `--dev`;
  - `key create` before `dek`;
  - `list` in the tenant policies;
  - no `retry`;
  - namespaces marked as Vault Enterprise;
  - Transit gets the enable commands and the policy paths it needs.
- **GCP:** the five permissions, with what each is for; the typos "Clout"
  and "Cloup".
- **Azure:** Microsoft Entra ID (formerly Azure Active Directory); "need" →
  "needs".
- **Links:**
  - the dead "secure-by-default" link is now plain text on the five
    integration pages and the three tutorial pages that had it;
  - SDK links point to `kms-go/kes`.

## Not changed

- **AWS IAM policy.** The KMS actions (`Decrypt`, `DescribeKey`, `Encrypt`)
  were not checked against AWS: there was no account to test with. AWS
  documents `kms:GenerateDataKey` and `kms:Decrypt` for secrets encrypted
  with a customer-managed key, so the list may be wrong. It stays until it
  can be tested.
- **Vendor UI steps and screenshots** (Azure portal, Fortanix, Entrust,
  CipherTrust `ksctl`): these could not be checked.
- **Entrust's vendor links** answer 403 to automated clients. They were not
  judged dead.
