---
title: KES Command Line Interface
date: 2023-03-03
lastmod: :git
draft: false
heading: true
tableOfContents: true
---

## Quickstart

### Install

The KES server and CLI is available as a single binary for Linux (`amd64`, `arm64`), as a container image, or can be built from source.

{{< tabs "kes-cli-binaries" >}}

{{< tab "Binary Downloads" >}}
Binary Releases

Download the binary for your system architecture from the [aursu/minio-kes releases](https://github.com/aursu/minio-kes/releases/latest).

| OS       | ARCH    | Binary                                                                                       |
|:--------:|:-------:|:--------------------------------------------------------------------------------------------:|
| linux    | amd64   | [linux-amd64](https://github.com/aursu/minio-kes/releases/latest/download/kes-linux-amd64)         |
| linux    | arm64   | [linux-arm64](https://github.com/aursu/minio-kes/releases/latest/download/kes-linux-arm64)         |

Download the binary using `curl`.
Replace `<ARCH>` with your CPU architecture.
```sh {.copy}
curl -sSL --tlsv1.2 'https://github.com/aursu/minio-kes/releases/latest/download/kes-linux-<ARCH>' -o ./kes
```
```sh {.copy}
chmod +x ./kes
```

You can also verify the binary with [minisign](https://jedisct1.github.io/minisign/) by downloading the corresponding [`.minisig`](https://github.com/aursu/minio-kes/releases/latest) signature file. 
Run:
```sh {.copy}
curl -sSL --tlsv1.2 'https://github.com/aursu/minio-kes/releases/latest/download/kes-linux-<ARCH>.minisig' -o ./kes.minisig
```
```sh {.copy}
minisign -Vm ./kes -P RWTvgOld+/06Lrk1N2l2Xl/dlFuXqfNFB94zvnrREww9vLNQix3OIt16
```

{{< /tab >}}

{{< tab "Docker" >}}   

Pull the latest release via:
``` {.copy}
docker pull ghcr.io/aursu/kes
```
{{< /tab >}}

{{< tab "Source" >}}

Build the binary from the fork's sources with your Go toolchain (Go 1.26 or later):

```sh {.copy}
git clone --branch fork https://github.com/aursu/minio-kes.git
cd minio-kes
go build -o kes ./cmd/kes
```

{{< /tab>}}
{{< /tabs >}}

After obtaining the binary, run it from the terminal with any of the available commands.

## Available commands

|Command                                           |Description                            |
|:-------------------------------------------------|:--------------------------------------|
| **Start**                                        |                                       |
| [`server`]({{< relref "/cli/kes-server" >}})     | Start a KES server                    |
| **Manage**                                       |                                       |
| [`identity`]({{< relref "/cli/kes-identity" >}}) | Manage KES identities                 |
| [`key`]({{< relref "/cli/kes-key" >}})           | Manage cryptographic keys             |
| [`policy`]({{< relref "/cli/kes-policy" >}})     | Manage KES policies                   |
| **Audit**                                        |                                       |
| [`log`]({{< relref "/cli/kes-log" >}})           | Print error and audit log events      |
| [`metric`]({{< relref "/cli/kes-metric" >}})     | Print server metrics                  |
| [`status`]({{< relref "/cli/kes-status" >}})     | Print server status                   |
| **Administer**                                   |                                       |
| [`migrate`]({{< relref "/cli/kes-migrate" >}})   | Migrate KMS data                      |
| [`update`]({{< relref "/cli/kes-update" >}})     | Update KES binary                     |
