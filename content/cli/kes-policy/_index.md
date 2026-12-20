---
title: kes policy
date: 2023-03-03
lastmod: :git
draft: false
tableOfContents: true
---

## Overview


The `kes policy` commands display the policies of the MinIO Key Encryption Service (KES).

Policies and the identities assigned to them are defined in the `policy` section of the KES [configuration file]({{< relref "tutorials/configuration.md#config-file" >}}).
For each `policy.policyname`, add or remove identities in the `policy.policyname.identities` array, then restart the KES server or send it `SIGHUP` to reload the file.

## Subcommands

|Subcommands                                         |Description                     |
|:---------------------------------------------------|:-------------------------------|
|[`info`]({{< relref "/cli/kes-policy/info" >}})     |Get information about a policy  |
|[`show`]({{< relref "/cli/kes-policy/show" >}})     |Display a policy                |


## Deprecated

|Subcommands                                        |Description                                    |
|:--------------------------------------------------|:----------------------------------------------|
|[`ls`]({{< relref "/cli/deprecated/policy-ls" >}}) | Use [`kes ls`]({{< relref "/cli/kes-ls/" >}}) |