import { decodeHTML } from "entities";

// Opening/closing Markdown fence (``` / ```html / ```plaintext), optionally wrapped in <p> by an editor
const LEADING_FENCE = /^\s*(?:<p[^>]*>\s*)?`{3,}[\w-]*[ \t]*(?:<\/p>)?/i;
const TRAILING_FENCE = /(?:<p[^>]*>\s*)?`{3,}[ \t]*(?:<\/p>)?\s*$/i;
// Markdown hard line break: a backslash ending a line (left by the old Markdown-mode editor)
const MARKDOWN_LINE_BREAK = /[ \t]*\\(\r?\n)/g;
// Editor code block: <pre><code class="language-…">escaped source</code></pre>
const CODE_BLOCK = /<pre[^>]*>\s*<code[^>]*>([\s\S]*?)<\/code>\s*<\/pre>/gi;
const LOOKS_LIKE_HTML = /^<(?:!doctype|!--|[a-z])[\s\S]*>$/i;
// Escaped document start left by pasting raw HTML as plain text: <p>&lt;!DOCTYPE html&gt;</p>
const ESCAPED_HTML_START = /&lt;\s*(?:!doctype|html|head|body)/i;
const HTML_TAG = /<[^<>]+>/g;

const stripMarkdown = (content) =>
  content
    .trim()
    .replace(LEADING_FENCE, "")
    .replace(TRAILING_FENCE, "")
    .replace(MARKDOWN_LINE_BREAK, "$1")
    .trim();

const nbspToSpace = (text) => text.replace(/\u00a0/g, " ");

// HTML pasted into the editor's code block is stored escaped; turn it back into real markup so it renders
const unwrapHtmlCodeBlocks = (content) =>
  content.replace(CODE_BLOCK, (block, inner) => {
    const source = stripMarkdown(nbspToSpace(decodeHTML(inner.replace(/<br\s*\/?>/gi, "\n"))));
    return LOOKS_LIKE_HTML.test(source) ? source : block;
  });

// HTML pasted as plain text in the editor is stored as <p>&lt;tag&gt;</p> lines; rebuild the real markup
const unwrapEscapedHtmlParagraphs = (content) => {
  if (!ESCAPED_HTML_START.test(content)) return content;

  const text = nbspToSpace(
    decodeHTML(
      content
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<\/p>/gi, "\n")
        .replace(/<[^>]+>/g, "")
    )
  );

  const source = stripMarkdown(text);
  return LOOKS_LIKE_HTML.test(source) ? source : content;
};

// Repairs templates already saved with <td&nbsp;style="..."> (nbsp inside a tag breaks the tag)
const repairNbspInTags = (content) =>
  content.replace(HTML_TAG, (tag) => tag.replace(/&nbsp;|\u00a0/gi, " "));

/** Clean an email template body: render HTML pasted in a code block or as plain text, drop Markdown fences, repair broken tags. */
export const stripEmailCodeFence = (content = "") =>
  repairNbspInTags(
    stripMarkdown(unwrapEscapedHtmlParagraphs(unwrapHtmlCodeBlocks(String(content ?? ""))))
  );