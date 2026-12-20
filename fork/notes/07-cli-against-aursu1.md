# 07 — The CLI pages against kes aursu.1

Date: 2026-12-20. Docs audit, step K1a: the 36 pages under `content/cli/`
against `kes` `2025-03-12T09-35-18Z.aursu.1` (aursu/minio-kes, commit
`2f6fbc6f`).

## How it was checked

- **Help.** `kes <command> --help` for every command and subcommand, taken
  from the image `ghcr.io/aursu/kes:2025-03-12T09-35-18Z.aursu.1` on the
  build host. A script compares the flags of each help with the flags in the
  page's syntax block and `###` sections.
- **Live run.** The page examples ran against `kes server --dev` from the same
  image, in a throwaway container.
- **History.** The removals were traced with `git log -S` in aursu/minio-kes.

## What

- **Removed commands.**
  - `kes init`, `kes policy create` and `kes policy assign` were removed
    upstream in `2023-09-28T19-40-28Z` (#396, the stateful single-node
    server).
  - `kes secret` and its five subcommands were removed in
    `2023-10-03T00-48-37Z` (#399).
  - Run today, each prints the root usage and does nothing. Their nine
    pages are deleted.
  - `cli/deprecated/` gains a "Removed" table with the release and the
    replacement: the configuration file for policies; none for the others.
  - Hugo `aliases` were not used for the old addresses. With the empty
    `baseURL`, an alias redirects to `/cli/deprecated/`, which is outside
    `/minio/kes/`.
- **`kes policy`, `kes identity`.** The overviews said the commands
  "temporarily" create and remove policies and identities. Only display
  commands are left. Policies and identities live in the configuration
  file, which `SIGHUP` reloads (`cmd/kes/server.go:190`).
  - "Generate an API Key" ran `kes identity my-private-key.pem`, which is
    not a command. It now shows `kes identity new` and `kes identity of`.
  - A stray backtick in an `identity info` example is removed.
- **Prefix, not pattern.** `kes ls` and the deprecated `key ls`,
  `policy ls` and `identity ls` take a prefix. The live run shows
  `kes key ls 'my-key*'` lists nothing, while `kes key ls my-key` lists
  `my-key` and `my-key1`; `*` alone lists everything. The examples and
  parameters say so now.
  - `kes ls` lacked the argument.
  - The deprecation notes of `key ls` and `policy ls` named
    `kes identity ls`.
  - `identity ls` claimed to leave out admin identities. The live run lists
    the admin identity.
- **`--enclave, -e`.** The flag is on eight `key` and `policy` commands and
  on `key ls`, and was documented on none. A shared include says it selects
  an enclave of a server that has them, such as MinIO KMS. A KES server
  ignores it: in the live run, `kes key create enc-test -e foo` created the
  key in the server's one key space.
- **`kes key dek`, `kes key decrypt`.** `context` was explained with a
  Kubernetes `kubeconfig`. It is base64-encoded associated data
  (`cmd/kes/key.go:515,582`): decryption needs the same value. Also fixed:
  the `key key dek` typo in the syntax.
- **`kes migrate`.**
  - `--quiet` does not exist, and the examples used `--target` for `--to`.
    Both are refused with "unknown flag".
  - The MinIO KMS target is documented: `-s/--server`, `-e/--enclave`,
    `-a/--api-key` (defaults `MINIO_KMS_SERVER`, `MINIO_KMS_ENCLAVE`,
    `MINIO_KMS_API_KEY`) and `-k`. So are the exclusions the command checks
    (`cmd/kes/migrate.go:82-98`).
  - The pattern is a glob (`filepath.Match`) and is quoted in the examples.
- **`kes server`.**
  - The deprecated `--auth`, `--cert` and `--key` said a flag "takes
    precedence" over the configuration file. The server prints a warning
    and ignores it (`cmd/kes/server.go:96-105`).
  - The `--dev` sample output is aursu.1's.
  - The client exports use `MINIO_KES_SERVER` and `MINIO_KES_API_KEY`;
    `KES_SERVER` and `KES_API_KEY` are only legacy fallbacks
    (`internal/cli/env.go`).

## Not changed

- **Code, for a KES release** (aursu/minio-kes backlog):
  - The help of `kes key ls` and of the other list commands shows
    `'my-key*'`, which lists nothing.
  - `kes server --help` and the startup banner link upstream
    (`github.com/minio/kes#quick-start`, `min.io/docs/kes`).
  - Typos: "confg" and "Scrap rate".
  - The `--dev` sample keeps the banner's `Docs` line as the binary prints
    it.
- **Hidden flags.** `kes --auto-completion` and `--version` are in the root
  usage, which the CLI index page does not list as flags.
- **Other sections.** The concepts, tutorials, integrations and the
  `kes` calls in aursu/docs are steps K1b-K1d.
