# mdhtml

A small Markdown to HTML converter and command-line tool, written in plain JavaScript with no runtime dependencies.

- Converts a useful subset of Markdown (see [Supported syntax](#supported-syntax))
- Escapes all HTML in the input and refuses unsafe link URLs
- Works as a CLI and as a JavaScript library
- Parser written by hand: no regular expressions, no parsing libraries
- Over 170 tests using Node's built-in test runner

![mdhtml converting a Markdown file to HTML](docs/demo.png)

## Install

Run it without installing:

```
npx @sharior13/mdhtml notes.md
```

Or install it globally:

```
npm install -g @sharior13/mdhtml
```

Requires Node.js 20 or newer.

## Usage

```
mdhtml <input.md> [options]
```

By default, the HTML is written to a file with the same name as the input, next to it. `notes.md` becomes `notes.html`.

| Option | Description |
| --- | --- |
| `-o, --output <file>` | Write to this file instead. Missing folders are created. |
| `-p, --print` | Print the HTML to the terminal instead of writing a file. |
| `-h, --help` | Show the help message. |
| `-v, --version` | Show the version. |

### Examples

```
mdhtml notes.md                       # writes notes.html
mdhtml notes.md -o dist/page.html     # writes dist/page.html, creating dist/
mdhtml notes.md -p                    # prints the HTML only
mdhtml notes.md -p > page.html        # same as above, redirected by the shell
```

### Behavior to know about

- The output is an HTML **fragment** (headings, paragraphs and so on), not a complete page with `<html>` and `<head>`.
- An existing output file is overwritten without asking.
- The tool refuses to write over its own input file, including when the paths are spelled differently (`./notes.md` and `notes.md`).
- `-p` and `-o` cannot be used together.
- Exit code is `0` on success and `1` on any error. Errors print one short message to stderr, with no stack trace.
- Windows (`\r\n`) and Unix (`\n`) line endings are both accepted.

## Use as a library

```js
import { convert } from "@sharior13/mdhtml";

convert("# Hello **world**");
// "<h1>Hello <strong>world</strong></h1>"
```

`convert` takes a Markdown string and returns an HTML string. It does no file access.

## Supported syntax

**Blocks**

| Syntax | Notes |
| --- | --- |
| `# Heading` to `###### Heading` | A space after the `#` characters is required. Seven or more `#` is a paragraph. |
| Paragraphs | Consecutive lines are joined with a space. A blank line starts a new paragraph. |
| `> quote` | Consecutive lines are joined into one blockquote. |
| `- item`, `* item` | Unordered list. Flat only. |
| `1. item` | Ordered list. Flat only. The starting number is ignored, so the list always counts from 1. |
| ` ``` ` fenced code | An optional language label becomes `class="language-xyz"` on the `<code>` tag. Contents are escaped and never parsed. |
| `---` | Horizontal rule. |

**Inline**

| Syntax | Result |
| --- | --- |
| `**bold**` | `<strong>` |
| `*italic*` | `<em>` |
| `` `code` `` | `<code>`, contents are literal |
| `[text](url)` | `<a href>`, text can contain other inline formatting |
| `![alt](src)` | `<img>` |

Bold and italic can be nested inside each other and inside link text.

## Security

Markdown converters are a common source of cross-site scripting (XSS), so this one is strict by default:

- **All text is HTML-escaped.** `<script>alert(1)</script>` in a Markdown file comes out as visible text, not a live tag. This applies to paragraphs, headings, quotes, list items, code blocks and attribute values (link URLs, image sources, alt text, code language labels).
- **Raw HTML is not supported.** It is escaped like any other text.
- **Link and image URLs are checked.** Only `http://`, `https://`, `mailto:` and relative URLs are allowed, compared case-insensitively. Anything else, such as `javascript:` or `data:`, is not turned into a link and stays as plain text.
- **Code stays literal.** Nothing inside a code block or inline code span is parsed, so Markdown syntax in code can't change the output.

## Known limitations

This is a v1 with a deliberately small scope. These are not supported or behave differently from full Markdown (CommonMark):

**Blocks**

- Nested lists, nested blockquotes and indented continuation lines. An indented marker like `  - item` is a paragraph.
- Blank lines split a list into two separate lists.
- Mixing `-` and `*` markers keeps one list, and switching between bullets and numbers starts a new one.
- Setext headings (underlined with `===` or `---`). The line before `---` stays a paragraph.
- Only exactly `---` is a horizontal rule. `----`, `***` and `___` are not. A line of `* * *` becomes a one-item list.
- Closing code fences must be exactly three backticks. Longer fences (four or more) and `~~~` fences are not supported.
- Tables, footnotes, task lists and raw HTML blocks.

**Inline**

- Backslash escapes (`\*`) are not supported.
- Ambiguous asterisk runs: `***both***` renders as `<strong>*both</strong>*`, and two spaced asterisks like `5 * 3 * 2` are treated as italic.
- Link URLs and image sources that contain `)` are cut short at the first closing parenthesis.
- Autolinks (`<https://...>`), strikethrough, hard line breaks and reference-style links.

Several of these are pinned down by tests, so changes in behavior are visible.

## How it works

The conversion is split into small stages that each take one kind of input and return one kind of output:

```
markdown string
      |
      v
parseBlocks   (src/parser.js)    -> array of block objects
      |
      v
renderBlocks  (src/renderer.js)  -> HTML string
      |  ^
      |  |  calls parseInline on each block's text
      v  |
parseInline   (src/inline.js)    -> HTML for one piece of text
```

1. **Block parser** reads the input line by line and groups lines into blocks (heading, paragraph, blockquote, list, code, horizontal rule). Each block is a plain object, for example `{ type: "heading", level: 2, text: "Hello" }`. Text is kept raw at this stage.
2. **Inline parser** is a single-pass character scanner. At each position it checks whether a marker (backtick, `**`, `*`, `![`, `[`) opens a span, looks ahead for the matching closer, and recurses on the text in between. A marker with no closer is output as plain text. It escapes every character it outputs.
3. **Renderer** turns block objects into HTML. It sends text through the inline parser, except for code blocks, which are only escaped.
4. **`convert`** (`src/index.js`) connects the stages. The CLI (`bin/cli.js`) handles files and flags, and nothing else.

### Project structure

```
bin/cli.js          command-line interface
src/index.js        convert(markdown) -> html
src/parser.js       block parser
src/inline.js       inline scanner and HTML escaping
src/renderer.js     block renderer
test/               one test file per stage, plus CLI and end-to-end tests
test/fixtures/      a Markdown file covering all supported syntax
```

### Design notes

- **Two passes, not one.** Splitting block structure from inline formatting keeps each stage small and testable on its own.
- **No regular expressions.** Everything is done with string methods and loops, so each rule is explicit, and an unclosed or malformed marker simply falls through as text.
- **Parser and renderer tests are separate.** Parser tests compare block objects, renderer tests start from hand-built blocks, and a few end-to-end tests check the stages connect. A failing test points at one layer.
- **Table-driven tests.** Each test file holds tables of `[name, input, expected]` rows, so adding a case is one line.

## Development

```
git clone https://github.com/Sharior13/md-to-html.git
cd md-to-html
npm test              # run the whole suite
npm link              # makes the `mdhtml` command available locally
```

Run a single test file with `node --test test/parser.test.js`, or a group by name with `node --test --test-name-pattern="Lists"`.

The CLI tests run the real `bin/cli.js` as a child process against temporary folders, so they don't touch your files.

## Roadmap

Ideas for later versions:

- `--full` flag to wrap the output in a complete HTML page with basic styling
- Convert a whole folder at once, using `Promise.all`
- `--url` to fetch and convert remote Markdown with `fetch`
- Nested lists
- Rewrite the inline parser as a tokenizer plus a matching step, to handle ambiguous emphasis runs correctly

## License

[MIT](LICENSE)