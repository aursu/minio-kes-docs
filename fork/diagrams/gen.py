#!/usr/bin/env python3
"""Generate the KES documentation diagrams as SVG (one grid, theme classes).

Usage: fork/diagrams/gen.py assets/diagrams   (from the repository root)

Every SVG is inlined by the `diagram` shortcode; colours and fonts come from
the theme's CSS (.diagram in _components.scss), so the files carry classes,
not colours. Edit a diagram here and regenerate; fork/notes/12-diagrams.md.
"""
import os
import sys
from html import escape

H = 48          # node height
RX = 12         # node corner radius
GAP = 56        # edge length between nodes in a row
PAD = 20        # group padding
CW = 8.2        # width per character, Roboto 14px medium (generous)
MCW = 12        # width per character, Roboto Mono 20px (0.6 em)
MARGIN = 4


def node_w(label, minimum=120):
    return max(minimum, round(len(label) * CW + 44))


class Svg:
    def __init__(self, title):
        self.title = title
        self.back, self.mid, self.front = [], [], []
        self.maxx = self.maxy = 0
        self.minx = self.miny = 0

    def _ext(self, x0, y0, x1, y1):
        self.minx, self.miny = min(self.minx, x0), min(self.miny, y0)
        self.maxx, self.maxy = max(self.maxx, x1), max(self.maxy, y1)

    def node(self, x, y, label, kind="", w=None, stack=0):
        w = w or node_w(label)
        cls = f"n {kind}".strip()
        for i in range(stack, 0, -1):  # cards behind: several instances
            d = 6 * i
            self.front.append(f'<rect class="{cls} b" x="{x + d}" y="{y - d}" width="{w}" height="{H}" rx="{RX}"/>')
            self._ext(x, y - d, x + w + d, y + H)
        self.front.append(f'<rect class="{cls}" x="{x}" y="{y}" width="{w}" height="{H}" rx="{RX}"/>')
        tcls = f"t {kind}".strip()
        self.front.append(f'<text class="{tcls}" x="{x + w / 2:g}" y="{y + H / 2:g}">{escape(label)}</text>')
        self._ext(x, y, x + w, y + H)
        return (x, y, w)

    def group(self, x0, y0, x1, y1):
        self.back.append(f'<rect class="g" x="{x0}" y="{y0}" width="{x1 - x0}" height="{y1 - y0}" rx="16"/>')
        self._ext(x0, y0, x1, y1)

    def line(self, pts, start=False, end=False):
        d = "M" + " L".join(f"{x:g} {y:g}" for x, y in pts)
        self.mid.append(f'<path class="e" d="{d}"/>')
        if start:
            self.head(pts[1], pts[0])
        if end:
            self.head(pts[-2], pts[-1])

    def head(self, frm, to):
        (x0, y0), (x1, y1) = frm, to
        if x0 == x1:
            s = 1 if y1 > y0 else -1
            p = [(x1, y1), (x1 - 5, y1 - 9 * s), (x1 + 5, y1 - 9 * s)]
        else:
            s = 1 if x1 > x0 else -1
            p = [(x1, y1), (x1 - 9 * s, y1 - 5), (x1 - 9 * s, y1 + 5)]
        self.mid.append('<path class="h" d="M' + " L".join(f"{a:g} {b:g}" for a, b in p) + ' Z"/>')

    def text(self, x, y, s, cls="l", anchor="middle"):
        c = cls if anchor == "middle" else f"{cls} st"  # .st: text-anchor start (CSS beats the attribute)
        self.front.append(f'<text class="{c}" x="{x:g}" y="{y:g}">{escape(s)}</text>')
        w = len(s) * (MCW if "m" in cls.split() else 7)
        x0 = x - w / 2 if anchor == "middle" else (x if anchor == "start" else x - w)
        self._ext(x0, y - 9, x0 + w, y + 9)

    def render(self):
        x0, y0 = self.minx - MARGIN, self.miny - MARGIN
        w, h = self.maxx - self.minx + 2 * MARGIN, self.maxy - self.miny + 2 * MARGIN
        body = "\n".join(self.back + self.mid + self.front)
        return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0:g} {y0:g} {w:g} {h:g}" '
                f'width="{w:g}" height="{h:g}" role="img">\n'
                f'<title>{escape(self.title)}</title>\n{body}\n</svg>\n')


def chain(title, labels, kinds, group=None, arrows=False, below=None):
    """A row of nodes joined by edges; group=(i, j) boxes nodes i..j;
    below=(i, label, kind) hangs a node under node i, outside the group."""
    s = Svg(title)
    y = PAD + 8
    x, boxes = 0, []
    for i, (lab, kind) in enumerate(zip(labels, kinds)):
        if group and i == group[0] and i > 0:
            x += PAD  # room for the group's left side
        boxes.append(s.node(x, y, lab, kind))
        x += boxes[-1][2] + GAP
        if group and i == group[1]:
            x += PAD
    for a, b in zip(boxes, boxes[1:]):
        s.line([(a[0] + a[2], y + H / 2), (b[0], y + H / 2)], start=arrows, end=arrows)
    if group:
        gx0 = boxes[group[0]][0] - PAD
        gx1 = boxes[group[1]][0] + boxes[group[1]][2] + PAD
        s.group(gx0, y - PAD, gx1, y + H + PAD)
    if below:
        i, lab, kind = below
        bx, _, bw = boxes[i]
        cx = bx + bw / 2
        w = node_w(lab)
        ny = y + H + PAD + 40
        s.node(cx - w / 2, ny, lab, kind)
        s.line([(cx, y + H), (cx, ny)])
    return s


def scaling():
    s = Svg("Several KES clients connect to several KES servers, which share one KMS server")
    y = 30
    c = s.node(0, y, "KES Clients", "", stack=2)
    k = s.node(c[2] + GAP + 12, y, "KES Servers", "k", stack=2)
    m = s.node(k[0] + k[2] + GAP + 12, y, "KMS Server", "s")
    s.line([(c[0] + c[2] + 12, y + H / 2), (k[0], y + H / 2)], start=True, end=True)
    s.line([(k[0] + k[2] + 12, y + H / 2), (m[0], y + H / 2)], start=True, end=True)
    return s


def mtls():
    s = Svg("A KES client and a KES server connect over mutual TLS; each holds a private key and a certificate")
    y = 4
    c = s.node(0, y, "KES Client", "", w=150)
    k = s.node(150 + 200, y, "KES Server", "k", w=150)
    s.line([(150, y + H / 2), (350, y + H / 2)], start=True, end=True)
    s.text(250, y + H / 2 - 14, "mutual TLS", "l")
    for n in (c, k):
        s.text(n[0] + n[2] / 2, y + H + 18, "private key + certificate", "l")
    return s


def api_path():
    s = Svg("The API path /v1/key/create/my-key: version v1, API key, operation create, argument my-key")
    path = "/v1/key/create/my-key"
    parts = [("v1", "Version"), ("key", "API"), ("create", "Operation"), ("my-key", "Argument")]
    y = 16
    s.text(0, y, path, "m", anchor="start")
    pos = 1  # after the leading slash
    for seg, label in parts:
        x0, x1 = pos * MCW + 2, (pos + len(seg)) * MCW - 2
        cx = (x0 + x1) / 2
        s.line([(x0, y + 16), (x0, y + 21), (x1, y + 21), (x1, y + 16)])
        s.line([(cx, y + 21), (cx, y + 34)])
        s.text(cx, y + 46, label, "l")
        pos += len(seg) + 1
    return s


def migration_topology():
    s = Svg("A KES client talks to a KES server that is connected to two KMS instances, KMS 1 and KMS 2")
    y = 64
    c = s.node(0, y, "KES Client")
    gx0 = c[2] + GAP
    k = s.node(gx0 + PAD, y, "KES Server", "k")
    jx = k[0] + k[2] + 40
    m1 = s.node(jx + 40, y - 44, "KMS 1", "s")
    m2 = s.node(jx + 40, y + 44, "KMS 2", "s")
    s.line([(c[2], y + H / 2), (k[0], y + H / 2)])
    s.line([(k[0] + k[2], y + H / 2), (jx, y + H / 2)])
    s.line([(jx, y - 44 + H / 2), (jx, y + 44 + H / 2)])
    s.line([(jx, y - 44 + H / 2), (m1[0], y - 44 + H / 2)])
    s.line([(jx, y + 44 + H / 2), (m2[0], y + 44 + H / 2)])
    s.group(gx0, y - 44 - PAD, m1[0] + m1[2] + PAD, y + 44 + H + PAD)
    return s


def migration_flow():
    s = Svg("kes migrate runs on host C, which reads the keys from KMS 1 at A and writes them to KMS 2 at B")
    w = 150
    a = s.node(0, 20, "KMS 1", "s", w=w)
    b = s.node(w + 140, 20, "KMS 2", "s", w=w)
    cx = (w + 140 + w) / 2
    c = s.node(cx - w / 2, 150, "kes migrate", "k", w=w)
    s.text(-14, 20, "A", "l b", anchor="middle")
    s.text(w + 140 - 14, 20, "B", "l b", anchor="middle")
    s.text(cx - w / 2 - 14, 150, "C", "l b", anchor="middle")
    ay = 20 + H
    s.line([(w / 2, ay), (w / 2, 110), (cx - 20, 110), (cx - 20, 150)], end=True)
    s.line([(cx + 20, 150), (cx + 20, 110), (w + 140 + w / 2, 110), (w + 140 + w / 2, ay)], end=True)
    s.text(w / 2 + 50, 98, "read keys", "l")
    s.text(w + 140 + w / 2 - 50, 98, "write keys", "l")
    return s


CLIENT, SERVER = ("KES Client", ""), ("KES Server", "k")


def integ(name, provider, below=None):
    return name, chain(f"A KES client talks to a KES server, which stores its keys in {provider}",
                       ["KES Client", "KES Server", provider], ["", "k", "s"], group=(1, 2), below=below)


DIAGRAMS = dict([
    ("concepts-overview", chain("An application talks to a KES server, which talks to a central KMS",
                                ["Application", "KES Server", "KMS"], ["", "k", "s"], arrows=True)),
    ("concepts-scaling", scaling()),
    ("concepts-mtls", mtls()),
    ("concepts-api-path", api_path()),
    ("kms-migration-topology", migration_topology()),
    ("kms-migration-flow", migration_flow()),
    ("tls-proxy", chain("A KES client reaches the KES server through a TLS proxy; the KES server talks to the KMS",
                        ["KES Client", "TLS Proxy", "KES Server", "KMS"], ["", "", "k", "s"], group=(1, 2))),
    ("kes-for-minio", chain("MinIO and a KES server run together; the KES server talks to the KMS",
                            ["MinIO", "KES Server", "KMS"], ["", "k", "s"], group=(0, 1))),
    ("getting-started", chain("A KES client talks to a KES server, which stores its keys in a key store",
                              ["KES Client", "KES Server", "Key Store"], ["", "k", "s"], group=(1, 2))),
    ("filesystem-keystore", chain("A KES client talks to a KES server, which stores its keys on the filesystem",
                                  ["KES Client", "KES Server", "Filesystem"], ["", "k", "s"], group=(1, 2))),
    integ("aws-secrets-manager", "AWS Secrets Manager", below=(2, "AWS KMS", "s")),
    integ("azure-keyvault", "Azure Key Vault"),
    integ("entrust-keycontrol", "Entrust KeyControl"),
    integ("fortanix-sdkms", "Fortanix SDKMS"),
    integ("google-cloud-secret-manager", "Google Cloud Secret Manager"),
    integ("hashicorp-vault-keystore", "Vault"),
    integ("thales-ciphertrust", "CipherTrust Manager"),
])


def main(out):
    os.makedirs(out, exist_ok=True)
    for name, svg in DIAGRAMS.items():
        with open(os.path.join(out, name + ".svg"), "w") as fh:
            fh.write(svg.render())
    print(len(DIAGRAMS), "diagrams")


if __name__ == "__main__":
    main(sys.argv[1])
