// Checks the built site in dist/. Run `pnpm build` first, then `node --test`.
// The expected projects come from src/content, so publishing a draft needs no
// change here.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const MAX_IMAGE_BYTES = 600 * 1024;

if (!existsSync(join(dist, "index.html"))) {
  throw new Error(
    "dist/index.html is missing. Run `pnpm build` before these tests.",
  );
}

// ---------- text ----------

const ENTITIES = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

function decode(text) {
  return text.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (whole, name) => {
    if (/^#x/i.test(name))
      return String.fromCodePoint(parseInt(name.slice(2), 16));
    if (name[0] === "#") return String.fromCodePoint(Number(name.slice(1)));
    return ENTITIES[name.toLowerCase()] ?? whole;
  });
}

/** Evens out what Markdown typography changes: quotes, dashes, ellipses, spaces. */
function normalise(text) {
  return text
    .normalize("NFKC")
    .replace(/[‘’‛]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[‐-―−]/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

// ---------- content files ----------

function scalar(raw) {
  const value = raw.trim();
  if (value.startsWith('"')) return JSON.parse(value);
  if (value.startsWith("'")) return value.slice(1, -1).replaceAll("''", "'");
  if (/^[|>&*{]/.test(value)) {
    throw new Error(`Frontmatter syntax these tests cannot read: ${value}`);
  }
  return value.replace(/\s+#.*$/, "");
}

/** Reads only the YAML shapes src/content uses: scalars, string lists, gallery. */
function readEntry(file) {
  const source = readFileSync(file, "utf8").replaceAll("\r\n", "\n");
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(source);
  assert.ok(match, `${file} has no frontmatter`);

  const data = {};
  // A top-level key and everything indented below it.
  for (const [, key, value] of match[1].matchAll(
    /^([A-Za-z]\w*):(.*(?:\n(?:[ \t]+.*|- .*|\]|))*)/gm,
  )) {
    const text = value.trim();
    if (text.startsWith("[")) {
      data[key] = [
        ...text.matchAll(/"(?:[^"\\]|\\.)*"|'(?:[^']|'')*'|[^[\],\s][^[\],]*/g),
      ].map(([item]) => scalar(item));
    } else if (/^- /.test(text)) {
      data[key] = text
        .split(/\n?^\s*- /m)
        .slice(1)
        .map((item) =>
          /^\w+: /.test(item)
            ? Object.fromEntries(
                [...item.matchAll(/^\s*(\w+):\s*(.+)$/gm)].map(([, k, v]) => [
                  k,
                  scalar(v),
                ]),
              )
            : scalar(item),
        );
    } else {
      data[key] = scalar(text);
    }
  }
  return { slug: basename(file, ".md"), ...data, body: match[2] };
}

/** Markdown body as plain text, one entry per block. */
function paragraphs(body) {
  return body
    .split(/\n\s*\n/)
    .map((block) =>
      normalise(
        block
          .replace(/^\s*(?:#{1,6}|>|[-*+]|\d+\.)\s+/gm, "")
          .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
          .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
          .replace(/\*\*|__|`/g, "")
          .replace(/(^|\W)[*_](\S(?:.*?\S)?)[*_](?=\W|$)/g, "$1$2"),
      ),
    )
    .filter(Boolean);
}

const projectDir = join(root, "src/content/projects");
const projects = readdirSync(projectDir)
  .filter((name) => name.endsWith(".md"))
  .map((name) => {
    const entry = readEntry(join(projectDir, name));
    for (const key of ["title", "subtitle", "placement", "order"]) {
      assert.ok(entry[key], `${name}: could not read "${key}"`);
    }
    return {
      ...entry,
      draft: entry.draft === "true",
      order: Number(entry.order),
      tags: entry.tags ?? [],
      gallery: entry.gallery ?? [],
      paragraphs: paragraphs(entry.body),
    };
  })
  .sort((a, b) => a.order - b.order);

const bio = readEntry(join(root, "src/content/bio/index.md"));
const published = projects.filter(
  (p) => !p.draft && p.placement === "carousel",
);
const asides = projects.filter((p) => !p.draft && p.placement === "aside");
const withoutPage = projects.filter((p) => !published.includes(p));

// ---------- built HTML ----------

const VOID = new Set(
  "area base br col embed hr img input link meta source track wbr".split(" "),
);
const INLINE = new Set(
  "a abbr b code em i mark small span strong sub sup".split(" "),
);
const NOT_RENDERED = new Set(["script", "style", "template", "head"]);

/** A small parser for Astro's well-formed output. Nesting is kept as written. */
function parse(html) {
  const doc = { tag: "#document", attrs: {}, children: [], parent: null };
  let current = doc;
  const token =
    /<!--[\s\S]*?-->|<![^>]*>|<\/([a-z][\w-]*)\s*>|<([a-z][\w-]*)((?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>|[^<]+|</gi;
  let match;
  while ((match = token.exec(html))) {
    const [whole, closing, opening, attrText, selfClosing] = match;
    if (closing) {
      let node = current;
      while (node && node.tag !== closing.toLowerCase()) node = node.parent;
      if (node?.parent) current = node.parent;
    } else if (opening) {
      const tag = opening.toLowerCase();
      const attrs = {};
      for (const [, name, dq, sq, bare] of attrText.matchAll(
        /([^\s=>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g,
      )) {
        attrs[name.toLowerCase()] = decode(dq ?? sq ?? bare ?? "");
      }
      const node = { tag, attrs, children: [], parent: current };
      current.children.push(node);
      if (tag === "script" || tag === "style") {
        const end = html.indexOf(`</${tag}`, token.lastIndex);
        node.children.push(html.slice(token.lastIndex, end));
        token.lastIndex = html.indexOf(">", end) + 1;
      } else if (!VOID.has(tag) && !selfClosing) {
        current = node;
      }
    } else if (!whole.startsWith("<!")) {
      current.children.push(decode(whole));
    }
  }
  return doc;
}

function find(node, matches, found = []) {
  for (const child of node.children) {
    if (typeof child === "string") continue;
    if (matches(child)) found.push(child);
    if (child.tag !== "template") find(child, matches, found);
  }
  return found;
}

const byTag = (node, tag) => find(node, (n) => n.tag === tag);
const byAttr = (node, name) => find(node, (n) => name in n.attrs);

function inside(node, matches) {
  for (let n = node.parent; n; n = n.parent) if (matches(n)) return true;
  return false;
}

function rawText(node) {
  return node.children
    .map((child) => {
      if (typeof child === "string") return child;
      if (NOT_RENDERED.has(child.tag)) return "";
      return INLINE.has(child.tag) ? rawText(child) : ` ${rawText(child)} `;
    })
    .join("");
}

const textOf = (node) => normalise(rawText(node));

const nameOf = (node) =>
  normalise(
    node.attrs["aria-label"] ||
      [rawText(node), ...byTag(node, "img").map((i) => i.attrs.alt)].join(" "),
  );

function loadPage(file) {
  const html = readFileSync(file, "utf8");
  const doc = parse(html);
  const titles = byTag(doc, "title").filter(
    (n) => !inside(n, (p) => p.tag === "svg"),
  );
  const descriptions = byTag(doc, "meta").filter(
    (n) => n.attrs.name === "description",
  );
  return {
    file: relative(dist, file).replaceAll("\\", "/"),
    html,
    doc,
    text: textOf(doc),
    // <title> sits in <head>, which textOf leaves out, so read it directly.
    title: normalise(titles.map(rawText).join(" ")),
    titleCount: titles.length,
    description: normalise(
      descriptions.map((n) => n.attrs.content ?? "").join(" "),
    ),
  };
}

const pages = readdirSync(dist, { recursive: true })
  .filter((name) => name.endsWith(".html"))
  .map((name) => loadPage(join(dist, name)));
const home = pages.find((page) => page.file === "index.html");

function projectPage(slug) {
  const page = pages.find((p) => p.file === `projects/${slug}/index.html`);
  assert.ok(page, `dist/projects/${slug}/index.html was not built`);
  return page;
}

/** The slug a link points at, or null when it is not a project link. */
function linkedSlug(anchor) {
  const match = /^(?:https?:\/\/[^/]+)?\/projects\/([^/?#]+)/.exec(
    anchor.attrs.href ?? "",
  );
  return match && decodeURIComponent(match[1]);
}

function imageUrls(img) {
  const candidates = [img];
  if (img.parent.tag === "picture") {
    candidates.push(...byTag(img.parent, "source"));
  }
  return candidates.flatMap(({ attrs }) => [
    ...(attrs.src ? [attrs.src] : []),
    ...(attrs.srcset ?? "")
      .split(/,\s+/)
      .map((part) => part.trim().split(/\s+/)[0])
      .filter(Boolean),
  ]);
}

/** Astro names a built image after its source file, then adds a hash. */
const stem = (src) => basename(src).replace(/\.\w+$/, "");
const shows = (img, src) =>
  imageUrls(img).some((url) => basename(url).startsWith(`${stem(src)}.`));

// ---------- contact links ----------

const CONTACT_HREFS = [`mailto:${bio.email}`, bio.linkedinUrl, bio.resumeUrl];

/** What a visitor gets from a link: where it goes, its name and how it opens. */
const contactLink = (a) => ({
  href: a.attrs.href,
  name: nameOf(a),
  target: a.attrs.target ?? null,
  rel: (a.attrs.rel ?? "").split(/\s+/).filter(Boolean).sort(),
});

function homeContactLink(href) {
  const found = byTag(home.doc, "a").filter((a) => a.attrs.href === href);
  assert.equal(found.length, 1, `the home page should link once to ${href}`);
  return contactLink(found[0]);
}

/**
 * The page's one link for a contact address. A second link to the address, or
 * one with the same name that goes elsewhere, counts against "once".
 */
function onlyContactLink(page, href) {
  const { name } = homeContactLink(href);
  const found = byTag(page.doc, "a").filter(
    (a) => a.attrs.href === href || nameOf(a) === name,
  );
  assert.deepEqual(
    found.map((a) => a.attrs.href),
    [href],
    `expected exactly one "${name}" link, to ${href}`,
  );
  return found[0];
}

// ---------- tests ----------

test("the content files give these tests something to check", () => {
  assert.ok(published.length > 0, "no published carousel project was found");
  assert.ok(asides.length > 0, "no published aside project was found");
  for (const project of published) {
    assert.ok(project.cover && project.coverAlt, `${project.slug}: no cover`);
    assert.ok(project.paragraphs.length > 0, `${project.slug}: empty body`);
    assert.ok(project.tags.length > 0, `${project.slug}: no tags read`);
    for (const item of project.gallery) {
      assert.ok(item.src && item.alt, `${project.slug}: gallery not read`);
    }
  }
});

describe("which projects get a page", () => {
  test("every published carousel project has one", () => {
    const missing = published
      .map((p) => p.slug)
      .filter((s) => !existsSync(join(dist, "projects", s, "index.html")));
    assert.deepEqual(missing, []);
  });

  test("drafts and aside projects have none, and nothing links to one", () => {
    const hidden = withoutPage.map((p) => p.slug);
    for (const slug of hidden) {
      assert.ok(
        !existsSync(join(dist, "projects", slug)) &&
          !existsSync(join(dist, "projects", `${slug}.html`)),
        `${slug} is a draft or aside project but has a page`,
      );
    }
    for (const page of pages) {
      const linked = byTag(page.doc, "a").map(linkedSlug);
      assert.deepEqual(
        linked.filter((slug) => hidden.includes(slug)),
        [],
        `${page.file} links to a project with no page`,
      );
    }
  });

  test("every project link on the site leads to a built page", () => {
    for (const page of pages) {
      for (const slug of byTag(page.doc, "a").map(linkedSlug)) {
        if (slug) projectPage(slug);
      }
    }
  });
});

published.forEach((project, index) => {
  describe(`project page: ${project.slug}`, () => {
    test("has one h1 with the title, and the subtitle", () => {
      const page = projectPage(project.slug);
      assert.deepEqual(byTag(page.doc, "h1").map(textOf), [
        normalise(project.title),
      ]);
      assert.ok(
        page.text.includes(normalise(project.subtitle)),
        "the subtitle is missing",
      );
    });

    test("has a link back to the projects on the home page", () => {
      const page = projectPage(project.slug);
      const back = byTag(page.doc, "a").filter(
        (a) => a.attrs.href === "/#projects",
      );
      assert.ok(back.length > 0, "no link to /#projects");
      assert.ok(back.every(nameOf), "a back link has no name");
    });

    test("shows the whole writeup", () => {
      const page = projectPage(project.slug);
      for (const paragraph of project.paragraphs) {
        assert.ok(page.text.includes(paragraph), `missing: ${paragraph}`);
      }
    });

    test("shows the cover and every gallery image with its alt text", () => {
      const images = byTag(projectPage(project.slug).doc, "img");
      const expected = [
        { src: project.cover, alt: project.coverAlt },
        ...project.gallery.filter((item) => item.type === "image"),
      ];
      for (const { src, alt } of expected) {
        assert.ok(
          images.some(
            (img) =>
              shows(img, src) &&
              normalise(img.attrs.alt ?? "") === normalise(alt),
          ),
          `no image ${basename(src)} with alt "${alt}"`,
        );
      }
    });

    test("has each of the home page's contact links exactly once", () => {
      const page = projectPage(project.slug);
      for (const href of CONTACT_HREFS) {
        assert.deepEqual(
          contactLink(onlyContactLink(page, href)),
          homeContactLink(href),
        );
      }
    });

    test("keeps the contact links out of any navigation", () => {
      const page = projectPage(project.slug);
      for (const href of CONTACT_HREFS) {
        assert.ok(
          !inside(onlyContactLink(page, href), (n) => n.tag === "nav"),
          `the link to ${href} is inside a <nav>`,
        );
      }
    });

    test("puts the contact links before the writeup", () => {
      const page = projectPage(project.slug);
      const [body] = byTag(page.doc, "body");
      // In document order, so the last element holding the writeup's first
      // block is the innermost one around it.
      const elements = find(body, () => true);
      const writeup = elements.findLastIndex((n) =>
        textOf(n).includes(project.paragraphs[0]),
      );
      assert.ok(writeup >= 0, "the writeup was not found");
      for (const href of CONTACT_HREFS) {
        const link = onlyContactLink(page, href);
        assert.ok(
          elements.indexOf(link) < writeup,
          `the link to ${href} comes after the writeup starts`,
        );
      }
    });

    test("lists every tag", () => {
      // Tags such as "FEA" also occur in the prose, so look only at what is
      // left once the prose and titles are taken out.
      let rest = projectPage(project.slug).text;
      const prose = [
        ...project.paragraphs,
        ...published.flatMap((p) => [p.subtitle, p.title]),
      ];
      for (const text of prose) rest = rest.replaceAll(normalise(text), " | ");
      const missing = project.tags.filter(
        (tag) => !rest.includes(normalise(tag)),
      );
      assert.deepEqual(missing, []);
    });

    test("links to the next project, and the last one to the first", () => {
      const page = projectPage(project.slug);
      const next = published[(index + 1) % published.length];
      if (next === project) return;
      const links = byTag(page.doc, "a").filter(
        (a) => linkedSlug(a) === next.slug,
      );
      assert.ok(links.length > 0, `no link to ${next.slug}`);
      assert.ok(links.some(nameOf), "the next link has no name");
    });

    test("has its own title and description", () => {
      const page = projectPage(project.slug);
      assert.equal(page.titleCount, 1, "expected one <title>");
      assert.ok(
        page.title.includes(normalise(project.title)),
        `<title> is "${page.title}"`,
      );
      assert.ok(page.description, "no meta description");
      for (const other of pages) {
        if (other === page) continue;
        assert.notEqual(page.title, other.title, `same as ${other.file}`);
        assert.notEqual(
          page.description,
          other.description,
          `same as ${other.file}`,
        );
      }
    });

    test("uses only images that exist and are small enough to load", () => {
      const page = projectPage(project.slug);
      const urls = new Set(byTag(page.doc, "img").flatMap(imageUrls));
      assert.ok(urls.size > 0, "the page has no images");
      for (const url of urls) {
        if (url.startsWith("data:")) continue;
        const file = join(dist, decodeURIComponent(url.split(/[?#]/)[0]));
        assert.ok(existsSync(file), `${url} is not in dist`);
        const { size } = statSync(file);
        assert.ok(
          size <= MAX_IMAGE_BYTES,
          `${url} is ${Math.round(size / 1024)} KB`,
        );
      }
    });
  });
});

describe("home page projects", () => {
  const carousel = () => {
    const [node, ...extra] = byAttr(home.doc, "data-carousel");
    assert.ok(node, "no [data-carousel] on the home page");
    assert.equal(extra.length, 0, "more than one [data-carousel]");
    return node;
  };

  test("the back link has a #projects section to land on", () => {
    const targets = find(home.doc, (n) => n.attrs.id === "projects");
    assert.equal(targets.length, 1);
  });

  test("each photo links to its project, in order", () => {
    const slides = byAttr(carousel(), "data-carousel-slide");
    assert.equal(slides.length, published.length);
    published.forEach((project, i) => {
      const links = byTag(slides[i], "a").filter((a) =>
        byTag(a, "img").some((img) => shows(img, project.cover)),
      );
      assert.deepEqual(
        links.map(linkedSlug),
        [project.slug],
        `photo ${i + 1} should be one link to ${project.slug}`,
      );
    });
  });

  test("each caption has the title as a link, and the subtitle", () => {
    const captions = byAttr(carousel(), "data-carousel-caption");
    assert.equal(captions.length, published.length);
    published.forEach((project, i) => {
      const titles = byTag(captions[i], "a").filter(
        (a) => textOf(a) === normalise(project.title),
      );
      assert.deepEqual(
        titles.map(linkedSlug),
        [project.slug],
        `caption ${i + 1} should have one title link to ${project.slug}`,
      );
      assert.ok(
        textOf(captions[i]).includes(normalise(project.subtitle)),
        `caption ${i + 1} is missing its subtitle`,
      );
    });
  });

  test("has one position mark per project, named after it", () => {
    const marks = byAttr(carousel(), "data-carousel-mark");
    assert.deepEqual(
      marks.map((mark) => [mark.tag, nameOf(mark)]),
      published.map((p) => ["button", normalise(`Show ${p.title}`)]),
    );
  });

  test("has no arrow, previous or next buttons", () => {
    const buttons = find(
      home.doc,
      (n) => n.tag === "button" || n.attrs.role === "button",
    );
    const others = buttons.filter((b) => !("data-carousel-mark" in b.attrs));
    assert.deepEqual(
      others.filter(
        (b) =>
          inside(b, (n) => "data-carousel" in n.attrs) ||
          /\b(prev(ious)?|next|arrow)\b|[←→‹›«»]/i.test(nameOf(b)),
      ),
      [],
    );
  });

  test("leaves the writeups to the project pages", () => {
    const source = normalise(decode(home.html));
    for (const project of projects) {
      if (project.placement !== "carousel") continue;
      for (const paragraph of project.paragraphs) {
        for (const sentence of paragraph.split(/(?<=[.!?])\s+/)) {
          assert.ok(
            sentence.length < 30 || !source.includes(sentence),
            `the home page contains ${project.slug}'s writeup: ${sentence}`,
          );
        }
      }
    }
  });

  test("leaves the gallery photos to the project pages", () => {
    const found = published.flatMap((project) =>
      project.gallery
        .filter(
          (item) =>
            item.src !== project.cover &&
            (home.html.includes(`/${stem(item.src)}.`) ||
              normalise(decode(home.html)).includes(normalise(item.alt))),
        )
        .map((item) => basename(item.src)),
    );
    assert.deepEqual(found, []);
  });
});

test("no page nests a button or a link inside another", () => {
  const interactive = (n) => n.tag === "a" || n.tag === "button";
  for (const page of pages) {
    const nested = find(
      page.doc,
      (n) => interactive(n) && inside(n, interactive),
    );
    assert.deepEqual(nested.map(nameOf), [], page.file);
  }
});

describe("home page contact links", () => {
  const links = byTag(home.doc, "a");

  // Project pages are compared against these, so pin what they are.
  test("keep their names, targets and rel", () => {
    const newTab = { target: "_blank", rel: ["noopener", "noreferrer"] };
    assert.deepEqual(CONTACT_HREFS.map(homeContactLink), [
      { href: CONTACT_HREFS[0], name: "Email", target: null, rel: [] },
      { href: CONTACT_HREFS[1], name: "LinkedIn", ...newTab },
      { href: CONTACT_HREFS[2], name: "Resume", ...newTab },
    ]);
  });

  test("has email and LinkedIn links", () => {
    for (const href of [`mailto:${bio.email}`, bio.linkedinUrl]) {
      const found = links.filter((a) => a.attrs.href === href);
      assert.ok(found.length > 0, `no link to ${href}`);
      assert.ok(found.every(nameOf), `the link to ${href} has no name`);
    }
  });

  test("has exactly one resume link, outside the navigation", () => {
    const resume = links.filter(
      (a) => a.attrs.href === bio.resumeUrl || /r[eé]sum[eé]/i.test(nameOf(a)),
    );
    assert.deepEqual(
      resume.map((a) => a.attrs.href),
      [bio.resumeUrl],
    );
    assert.ok(
      !inside(resume[0], (n) => n.tag === "nav"),
      "the resume link is in the navigation",
    );
  });
});

test("Other Technical Work still shows its projects in full, in order", () => {
  const start = home.text.indexOf("Other Technical Work");
  assert.ok(start >= 0, "the Other Technical Work heading is gone");
  let position = start;
  for (const project of asides) {
    for (const text of [
      project.title,
      project.subtitle,
      ...project.paragraphs,
      ...project.tags,
    ]) {
      const at = home.text.indexOf(normalise(text), position);
      assert.ok(at >= 0, `${project.slug} is missing or out of order: ${text}`);
      position = at;
    }
  }
});

describe("page background", () => {
  function cssOf(page) {
    const linked = byTag(page.doc, "link")
      .filter((n) => n.attrs.rel === "stylesheet")
      .map((n) => readFileSync(join(dist, n.attrs.href), "utf8"));
    const inline = byTag(page.doc, "style").map((n) => n.children.join(""));
    return [...linked, ...inline].join("\n");
  }

  /** The body's own background, following var() to the value behind it. */
  function bodyBackground(page) {
    const css = cssOf(page);
    const [body] = byTag(page.doc, "body");
    const selectors = [
      "body",
      ...(body.attrs.class ?? "").split(/\s+/).map((name) => `.${name}`),
    ];
    let value;
    for (const [, selector, rules] of css.matchAll(/([^{};]+)\{([^{}]*)\}/g)) {
      if (!selector.split(",").some((s) => selectors.includes(s.trim()))) {
        continue;
      }
      const found = /(?:^|;)\s*background(?:-color)?\s*:\s*([^;]+)/.exec(rules);
      if (found) value = found[1].trim();
    }
    for (let hops = 0; hops < 5 && value?.startsWith("var("); hops++) {
      const name = /var\((--[\w-]+)/.exec(value)[1];
      value = new RegExp(`[{;\\s]${name}\\s*:\\s*([^;}]+)`)
        .exec(css)?.[1]
        .trim();
    }
    return value?.toLowerCase();
  }

  test("is white on every page", () => {
    for (const page of pages) {
      assert.match(
        bodyBackground(page) ?? "none",
        /^(#fff|#ffffff|white)$/,
        page.file,
      );
    }
  });

  test("the old grey is gone", () => {
    for (const page of pages) {
      assert.ok(
        !/#f3f4f5/i.test(cssOf(page) + page.html),
        `${page.file} still uses #f3f4f5`,
      );
    }
  });
});
