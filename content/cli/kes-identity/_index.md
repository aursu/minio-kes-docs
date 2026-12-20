---
title: kes identity
date: 2023-03-03
lastmod: :git
draft: false
tableOfContents: true
---

## Overview

Use the `kes identity` commands to create a new identity with its API key or certificate, to compute the identity of an API key or a certificate, and to display information about an identity on the KES server.

The identities that may access the KES server are defined in the `policy` section of the KES [configuration file]({{< relref "tutorials/configuration.md#config-file" >}}).
For each `policy.policyname`, add or remove identities in the `policy.policyname.identities` array, then restart the KES server or send it `SIGHUP` to reload the file.

This page provides information for the `kes identity` commands.

## Generate an API Key

[`kes identity new`]({{< relref "/cli/kes-identity/new" >}}) creates a new API key and prints it with its identity.

```sh {.copy}
kes identity new
```

[`kes identity of`]({{< relref "/cli/kes-identity/of" >}}) computes the identity of an existing API key or certificate.

```sh {.copy}
kes identity of my-certificate.crt
```



## Subcommands

|Subcommands                                       |Description                               |
|:-------------------------------------------------|:-----------------------------------------|
|[`info`]({{< relref "/cli/kes-identity/info" >}}) |Get information about a KES identity      |
|[`new`]({{< relref "/cli/kes-identity/new" >}})   |Create a KES identity                     |
|[`of`]({{< relref "/cli/kes-identity/of" >}})     |Compute a KES identity from a certificate |


## Related Content

- [KES Policy Configuration]({{< relref "/tutorials/configuration.md#policy-configuration" >}})
- [Conceptual information on KES]({{< relref "/concepts/_index.md" >}})

## Deprecated

|Subcommands                                          |Description                                    |
|:----------------------------------------------------|:----------------------------------------------|
|[`ls`]({{< relref "/cli/deprecated/identity-ls" >}}) | Use [`kes ls`]({{< relref "/cli/kes-ls/" >}}) |