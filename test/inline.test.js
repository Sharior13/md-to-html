import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { parseInline } from "../src/inline.js";

const inlineCases = [
    //basic
    ["plain text", "hello", "hello"],
    ["escapes html", "<b>", "&lt;b&gt;"],

    //italic
    ["italic", "*a*", "<em>a</em>"],
    ["italic in a sentence", "x *a* y", "x <em>a</em> y"],
    ["unclosed italic stays literal", "*a", "*a"],

    //bold
    ["bold", "**a**", "<strong>a</strong>"],
    ["unclosed bold stays literal", "**a", "**a"],

    //mixed italic and bold
    ["italic inside bold", "**a *b* c**", "<strong>a <em>b</em> c</strong>"],

    //inline code
    ["inline code", "a `b` c", "a <code>b</code> c"],
    ["code stays literal", "`**a**`", "<code>**a**</code>"],
    ["code escapes html", "`<b>`", "<code>&lt;b&gt;</code>"],
    ["unclosed backtick", "`a", "`a"],

    //images
    ["image", "![alt](pic.png)", '<img src="pic.png" alt="alt">'],
    ["image with empty alt", "![](pic.png)", '<img src="pic.png" alt="">'],
    ["image with empty src", "![alt]()", "![alt]()"],
    ["image with empty alt and src", "![]()", "![]()"],
    ["image with whitespace-only src", "![alt]( )", "![alt]( )"],
    ["javascript image src", "![a](javascript:alert(1))", "![a](javascript:alert(1))"],

    //links
    ["link", "[a](https://x.com)", '<a href="https://x.com">a</a>'],
    ["link with bold text", "[**a**](u)", '<a href="u"><strong>a</strong></a>'],
    ["bracket without parens", "[a] b", "[a] b"],
    ["javascript link is plain text", "[a](javascript:alert(1))", "[a](javascript:alert(1))"],
    ["lone bang", "wow!", "wow!"],
    ["empty link text", "[](https://x.com)", "[](https://x.com)"],
    ["empty link url", "[a]()", "[a]()"],
    ["empty link text and url", "[]()", "[]()"],
    ["whitespace-only link text", "[ ](https://x.com)", "[ ](https://x.com)"],
    ["whitespace-only link url", "[a]( )", "[a]( )"],
    ["empty link inside a sentence", "a [](u) b", "a [](u) b"],
    ["valid link after an empty one", "[](u) [a](https://x.com)", '[](u) <a href="https://x.com">a</a>'],
    ["double escaping is avoided", "[a & b](u)", '<a href="u">a &amp; b</a>'],
    ["ampersand in url", "[a](https://x.com?p=1&q=2)", '<a href="https://x.com?p=1&amp;q=2">a</a>'],
    ["markup chars in url are literal", "[a](https://x.com/*b*)", '<a href="https://x.com/*b*">a</a>'],
    ["uppercase javascript url", "[a](JavaScript:alert(1))", "[a](JavaScript:alert(1))"],

    //link escaping and markup
    ["quote in url is escaped", '[a](x"y)', '<a href="x&quot;y">a</a>'],
    ["html in link text is escaped", "[<b>](u)", '<a href="u">&lt;b&gt;</a>'],
    ["markup in link text works", "[*a*](u)", '<a href="u"><em>a</em></a>'],
    ["url is trimmed", "[a]( https://x.com )", '<a href="https://x.com">a</a>'],
    ["unclosed link stays literal", "[a](b", "[a](b"],

    //url safety
    ["relative url is allowed", "[a](docs/x.html)", '<a href="docs/x.html">a</a>'],
    ["colon after a slash is allowed", "[a](docs/a:b.html)", '<a href="docs/a:b.html">a</a>'],
    ["mailto is allowed", "[a](mailto:me@x.com)", '<a href="mailto:me@x.com">a</a>'],
    ["data url is plain text", "[a](data:text/html,x)", "[a](data:text/html,x)"],

    //image escaping
    ["quote in alt is escaped", '![a"b](pic.png)', '<img src="pic.png" alt="a&quot;b">'],
    ["ampersand in src is escaped", "![a](p.png?x=1&y=2)", '<img src="p.png?x=1&amp;y=2" alt="a">'],

    //code protects everything
    ["link syntax inside code stays literal", "`[a](https://x.com)`", "<code>[a](https://x.com)</code>"],

    ["bold inside italic", "*a **b** c*", "<em>a <strong>b</strong> c</em>"],
    ["three asterisks (known limitation)", "***both***", "<strong>*both</strong>*"],
];

describe("Inline", ()=>{
    for(const [name, input, expected] of inlineCases){
        test(name, ()=>{
            assert.equal(parseInline(input), expected);
        });
    }
});