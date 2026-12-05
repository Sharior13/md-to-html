# Markdown Converter Test File

This file exercises every feature in the v1 supported syntax list, plus a few edge cases. Convert it and open the result in a browser to check each section.

---

## 1. Headings

# Heading level 1
## Heading level 2
### Heading level 3
#### Heading level 4
##### Heading level 5
###### Heading level 6

####### Seven hashes should be a plain paragraph, not a heading

#No space after the hash should be a plain paragraph

## Heading with **bold** and `code` inside

---

## 2. Paragraphs

This is a simple paragraph.

This paragraph is written across
three consecutive lines and should
be joined into a single paragraph.

This is a separate paragraph after a blank line.


Two blank lines above this one should behave the same as one.

---

## 3. Inline formatting

This has **bold text** in the middle of a sentence.

This has *italic text* in the middle of a sentence.

This has `inline code` in the middle of a sentence.

Mixed in one line: **bold**, *italic*, and `code` together.

Two bold spans: **first** and **second** in one line.

Inline code protects its contents: `**this is not bold**` and `*this is not italic*`.

A lone asterisk like 5 * 3 should stay as it is.

An unclosed **bold marker should not break the page.

---

## 4. Links and images

Here is a [link to Example](https://example.com) in a sentence.

Two links: [first](https://example.com/one) and [second](https://example.com/two).

A link with **bold** text: [**bold link**](https://example.com).

An image: ![A placeholder image](https://via.placeholder.com/150)

An image before a link: ![alt text](image.png) then [a link](https://example.com).

---

## 5. Unordered lists

- First item
- Second item
- Third item with **bold** text
- Fourth item with `code`

* Asterisk list item one
* Asterisk list item two

---

## 6. Ordered lists

1. First step
2. Second step
3. Third step with *italic* text

1. A new list that starts again
2. Second item

---

## 7. Blockquotes

> This is a blockquote.

> A blockquote with **bold** and *italic* text,
> spread across two lines.

---

## 8. Fenced code blocks

```js
const greeting = "hello";
console.log(greeting);
```

```
A code block with no language label.
```

Markdown syntax inside a code block must stay literal:

```md
# Not a heading
**Not bold**
- Not a list
> Not a quote
[Not a link](https://example.com)
```

HTML inside a code block must be escaped:

```html
<div class="box">
  <script>alert("hi")</script>
</div>
```

A code block with a blank line inside:

```
line one

line three
```

---

## 9. HTML escaping

The tag <script>alert("xss")</script> in a normal paragraph must show as visible text, not run.

Ampersands & angle brackets < > should be escaped too.

A fake link with HTML: <a href="https://example.com">not a real anchor</a>

---

## 10. Horizontal rules

Above the rule.

---

Below the rule.

---

## 11. Weird and edge cases

*

**

`

An empty link: [](https://example.com)

Special characters: café, naïve, 日本語, नेपाली, emoji 💔🥀

A very long line: Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua, ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.

Final paragraph with no trailing newline after it.