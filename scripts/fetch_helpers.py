import html
import re


def license_ok(name):
    n = name.lower()
    if "nc" in n.split("-") or "nd" in n.split("-"):
        return False
    return n.startswith(("cc by", "cc0", "public domain", "pd"))


def strip_tags(text):
    return html.unescape(re.sub(r"<[^>]+>", "", text)).strip()