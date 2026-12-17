#!/usr/bin/env python3
"""Regenerate sitemap.xml from the pages and data files. Run from the repo root: python3 tools/generate-sitemap.py"""
import json
BASE = "https://thesecrettrails.com/"
urls = [BASE + p for p in ["", "destinations.html", "experiences.html", "travel-tips.html", "about.html"]]
urls += [BASE + "destination.html?id=" + d["id"] for d in json.load(open("data/destinations.json"))["destinations"]]
urls += [BASE + "experiences.html?id=" + e["id"] for e in json.load(open("data/experiences.json"))["experiences"]]
urls += [BASE + "guide.html?id=" + g["id"] for g in json.load(open("data/travel-tips.json"))["guides"]]
body = "\n".join(f"  <url><loc>{u.replace('&', '&amp;')}</loc></url>" for u in urls)
open("sitemap.xml", "w").write(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{body}\n</urlset>\n')
print(len(urls), "URLs written")
