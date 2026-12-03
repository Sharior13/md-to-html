/*
 * BLOCK SHAPES
 *
 * parseBlocks(markdown) returns an array of block objects.
 * Every block has a `type`. The other fields depend on the type.
 *
 * Text fields hold RAW text: no HTML escaping and no inline formatting
 * applied yet. The renderer escapes it and runs the inline parser,
 * except for code blocks, which stay literal.
 *
 * heading
 *   { type: "heading", level: 1-6, text: string }
 *   "## Hello"  ->  { type: "heading", level: 2, text: "Hello" }
 *
 * paragraph
 *   { type: "paragraph", text: string }
 *   Consecutive lines are joined with a single space.
 *
 * blockquote
 *   { type: "blockquote", text: string }
 *   The leading ">" and one optional space are removed from each line.
 *   Consecutive quote lines are joined with a single space.
 *
 * list
 *   { type: "list", ordered: boolean, items: string[] }
 *   Flat lists only. Each item is raw text with its marker removed
 *   ("-", "*", or "1.").
 *
 * code
 *   { type: "code", lang: string | null, text: string }
 *   `lang` is the label after the opening fence, or null if there is none.
 *   `text` is the lines between the fences, joined with "\n".
 *
 * hr
 *   { type: "hr" }
 *   A horizontal rule has no other fields.
 *
 * Not blocks: bold, italic, inline code, links, and images. Those are
 * handled by the inline parser inside a block's text.
 */