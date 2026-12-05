import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { renderBlocks } from "../src/renderer.js";
import { p, h, q, hr, ul, ol, code } from "./helpers.js";

const renderCases = [
    //basic blocks
    ["paragraph", [p("hello")], "<p>hello</p>"],
    ["heading level 3", [h(3, "Title")], "<h3>Title</h3>"],
    ["blockquote", [q("hello")], "<blockquote><p>hello</p></blockquote>"],
    ["horizontal rule", [hr()], "<hr>"],

    //joining
    ["blocks joined by a newline", [h(1, "A"), p("b")], "<h1>A</h1>\n<p>b</p>"],
    ["empty input", [], ""],
    [
        "mixed blocks",
        [p("a"), q("b"), hr(), p("c")],
        "<p>a</p>\n<blockquote><p>b</p></blockquote>\n<hr>\n<p>c</p>",
    ],

    //lists
    ["unordered list", [ul("a", "b")], "<ul><li>a</li><li>b</li></ul>"],
    ["ordered list", [ol("a", "b")], "<ol><li>a</li><li>b</li></ol>"],
    ["single item", [ul("a")], "<ul><li>a</li></ul>"],
    [
        "list between paragraphs",
        [p("x"), ul("a"), p("y")],
        "<p>x</p>\n<ul><li>a</li></ul>\n<p>y</p>",
    ],

    //code blocks
    ["code, no language", [code(null, "hi")], "<pre><code>hi</code></pre>"],
    ["code with language", [code("js", "a")], '<pre><code class="language-js">a</code></pre>'],
    ["code escapes html", [code(null, "<div>")], "<pre><code>&lt;div&gt;</code></pre>"],
    ["code keeps markdown literal", [code(null, "**a**")], "<pre><code>**a**</code></pre>"],
    ["code keeps newlines", [code(null, "a\n\nb")], "<pre><code>a\n\nb</code></pre>"],
    ["empty code block", [code(null, "")], "<pre><code></code></pre>"],
    [
        "escapes the language label",
        [code('a"b', "x")],
        '<pre><code class="language-a&quot;b">x</code></pre>',
    ],

    //escaping
    ["escapes angle brackets", [p("<script>")], "<p>&lt;script&gt;</p>"],
    ["escapes ampersand", [p("a & b")], "<p>a &amp; b</p>"],
    ["existing entities are escaped", [p("&lt;")], "<p>&amp;lt;</p>"],
    ["escapes quotes in text", [p('say "hi"')], "<p>say &quot;hi&quot;</p>"],
    ["escapes in heading", [h(1, "<b>")], "<h1>&lt;b&gt;</h1>"],
    ["escapes in list item", [ul("<b>")], "<ul><li>&lt;b&gt;</li></ul>"],
    ["escapes in quote", [q("<b>")], "<blockquote><p>&lt;b&gt;</p></blockquote>"],
];

describe("Renderer", ()=>{
    for(const [name, blocks, expected] of renderCases){
        test(name, ()=>{
            assert.equal(renderBlocks(blocks), expected);
        });
    }

    test("unknown block type throws", ()=>{
        assert.throws(
            () => renderBlocks([{ type: "mystery" }]),
            { message: "Unknown block type: mystery" }
        );
    });
});