"""Read HTML from stdin and render Markdown locally with Crawl4AI."""
from __future__ import annotations

import json
import sys
from bs4 import BeautifulSoup
from crawl4ai.markdown_generation_strategy import DefaultMarkdownGenerator


def main():
    payload = json.load(sys.stdin)
    soup = BeautifulSoup(payload["html"], "lxml")
    for node in soup.select("script, style, iframe, form, nav, header, footer, noscript, svg"):
        node.decompose()
    body = soup.select_one("main, article, [role=main]") or soup.body or soup
    markdown = DefaultMarkdownGenerator(options={"ignore_images": True}).generate_markdown(
        input_html=str(body), base_url=payload["url"]
    )
    print(json.dumps({"text": markdown.raw_markdown.strip()[:12000]}))


if __name__ == "__main__":
    main()
