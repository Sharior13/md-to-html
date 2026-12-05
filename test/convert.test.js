import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { convert } from "../src/index.js";

const convertCases = [
    ["heading and paragraph", "# Hi\n\nthere", "<h1>Hi</h1>\n<p>there</p>"],
    ["inline markup in a heading", "# Hi **there**", "<h1>Hi <strong>there</strong></h1>"],
    ["list with a link", "- [a](https://x.com)", '<ul><li><a href="https://x.com">a</a></li></ul>'],
    ["code block stays literal", "```\n**a**\n```", "<pre><code>**a**</code></pre>"],
    ["script tag is escaped", "<script>alert(1)</script>", "<p>&lt;script&gt;alert(1)&lt;/script&gt;</p>"],
    ["windows line endings", "# Hi\r\n\r\na\r\nb", "<h1>Hi</h1>\n<p>a b</p>"],
    ["empty input", "", ""],
];

describe("convert", ()=>{
    for(const [name, input, expected] of convertCases){
        test(name, ()=>{
            assert.equal(convert(input), expected);
        });
    }

    test("test.md converts without crashing", async ()=>{
        const md = await readFile(new URL("./fixtures/test.md", import.meta.url), "utf8");
        const html = convert(md);
        assert.ok(html.startsWith("<h1>Markdown Converter Test File</h1>"));
        assert.ok(!html.includes("<script"));
    });
});