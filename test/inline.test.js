import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { parseInline } from "../src/inline.js";

const inlineCases = [
    ["plain text", "hello", "hello"],
    ["escapes html", "<b>", "&lt;b&gt;"],
    ["italic", "*a*", "<em>a</em>"],
    ["italic in a sentence", "x *a* y", "x <em>a</em> y"],
    ["unclosed italic stays literal", "*a", "*a"],
    ["bold", "**a**", "<strong>a</strong>"],
    ["unclosed bold stays literal", "**a", "**a"],
    ["italic inside bold", "**a *b* c**", "<strong>a <em>b</em> c</strong>"],
    ["inline code", "a `b` c", "a <code>b</code> c"],
    ["code stays literal", "`**a**`", "<code>**a**</code>"],
    ["code escapes html", "`<b>`", "<code>&lt;b&gt;</code>"],
    ["unclosed backtick", "`a", "`a"],
    // ["link", "[a](https://x.com)", '<a href="https://x.com">a</a>'],
    // ["link with bold text", "[**a**](u)", '<a href="u"><strong>a</strong></a>'],
    // ["image", "![alt](pic.png)", '<img src="pic.png" alt="alt">'],
    // ["bracket without parens", "[a] b", "[a] b"],
    // ["javascript link is plain text", "[a](javascript:alert(1))", "[a](javascript:alert(1))"],
    // ["lone bang", "wow!", "wow!"],
];

describe("Inline", ()=>{
    for(const [name, blocks, expected] of inlineCases){
        test(name, ()=>{
            assert.equal(parseInline(blocks), expected);
        });
    }
});