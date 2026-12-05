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
];

describe("Inline", ()=>{
    for(const [name, blocks, expected] of inlineCases){
        test(name, ()=>{
            assert.equal(parseInline(blocks), expected);
        });
    }
});