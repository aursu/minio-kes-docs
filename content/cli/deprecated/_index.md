---
title: Deprecated commands
date: 2024-07-15
lastmod: :git
draft: false
tableOfContents: true
weight: 1000
---

The following commands have been deprecated.
Replacement commands are listed, where applicable.

## Deprecated

|Subcommands                                                   |Description                                    |
|:-------------------------------------------------------------|:----------------------------------------------|
|[`identity ls`]({{< relref "/cli/deprecated/identity-ls" >}}) | Use [`kes ls`]({{< relref "/cli/kes-ls/" >}}) |
|[`key ls`]({{< relref "/cli/deprecated/key-ls" >}})           | Use [`kes ls`]({{< relref "/cli/kes-ls/" >}}) |
|[`policy ls`]({{< relref "/cli/deprecated/policy-ls" >}})     | Use [`kes ls`]({{< relref "/cli/kes-ls/" >}}) |

## Removed

The following commands no longer exist.
Run, they print the usage of `kes` and do nothing.

|Command              |Removed in KES release  |Replacement                                                                                  |
|:--------------------|:-----------------------|:--------------------------------------------------------------------------------------------|
|`kes init`           |`2023-09-28T19-40-28Z`  |None: the stateful single-node server was removed                                            |
|`kes policy create`  |`2023-09-28T19-40-28Z`  |Define policies in the [configuration file]({{< relref "/tutorials/configuration#config-file" >}}) |
|`kes policy assign`  |`2023-09-28T19-40-28Z`  |List identities under the policy in the [configuration file]({{< relref "/tutorials/configuration#config-file" >}}) |
|`kes secret` and its subcommands `create`, `info`, `ls`, `rm`, `show` |`2023-10-03T00-48-37Z`  |None: KES no longer stores secrets                                   |
