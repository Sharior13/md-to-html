import { test } from "node:test";
import assert from "node:assert/strict";
import { parseBlocks } from "../src/parser.js";
import { p, h, q, hr, ol, ul, code } from "./helpers.js";

//table driven test
//variables: case name, test input, expected output
const paragraphCases = [
    ["single line", "hello", [p("hello")]],
    ["joined line", "a\nb", [p("a b")]],
    ["blank line splits", "a\n\nb", [p("a"), p("b")]],
    ["empty input", "", []],
];
const headingCases = [
    ["lvl 1 header", "# hello" , [h(1, "hello")]],
    ["lvl 2 header", "## hello" , [h(2, "hello")]],
    ["lvl 3 header", "### hello" , [h(3, "hello")]],
    ["lvl 4 header", "#### hello" , [h(4, "hello")]],
    ["lvl 5 header", "##### hello" , [h(5, "hello")]],
    ["lvl 6 header", "###### hello" , [h(6, "hello")]],
    ["lvl 7 header (paragraph)", "####### hello" , [p("####### hello")]],
    ["normal hashtag", "#hello" , [p("#hello")]],
    ["heading then paragraph, no blank line", "# Title\nHello", [h(1, "Title"), p("Hello")]],
    ["consecutive headings", "# One\n## Two", [h(1, "One"), h(2, "Two")]],
    ["paragraph then heading, no blank line", "text\n# Title", [p("text"), h(1, "Title")]],
    ["heading with blank lines around it", "a\n\n# Title\n\nb", [p("a"), h(1, "Title"), p("b")]],
    ["hash alone", "#", [p("#")]],
];
const blockquoteCases = [
    ["single quote", "> hello", [q("hello")]],
    ["multi-line quote joins", "> a\n> b", [q("a b")]],
    ["quote then paragraph", "> a\nb", [q("a"), p("b")]],
    ["paragraph then quote", "a\n> b", [p("a"), q("b")]],
    ["no space after marker", ">hello world", [q("hello world")]],
    ["quote split by blank line", "> a\n\n> b", [q("a"), q("b")]],
];
const hrCases = [
    ["single rule", "---", [hr()]],
    ["rule between paragraphs", "a\n\n---\n\nb", [p("a"), hr(), p("b")]],
    ["paragraph then rule, no blank line", "a\n---", [p("a"), hr()]],
    ["rule then paragraph, no blank line", "---\na", [hr(), p("a")]],
    ["rule ends a quote", "> a\n---", [q("a"), hr()]],
    ["heading then rule", "# Title\n---", [h(1, "Title"), hr()]],
    ["consecutive rules", "---\n---", [hr(), hr()]],
    ["surrounding spaces ignored", "  ---  ", [hr()]],
    ["two dashes is a paragraph", "--", [p("--")]],
    ["four dashes is a paragraph", "----", [p("----")]],
    ["dashes with text is a paragraph", "--- hello", [p("--- hello")]],
    ["dashes inside text is a paragraph", "a --- b", [p("a --- b")]],
];
const listCases = [
    //basics
    ["single unordered item", "- a", [ul("a")]],
    ["multiple unordered items", "- a\n- b", [ul("a", "b")]],
    ["asterisk markers", "* a\n* b", [ul("a", "b")]],
    ["mixed - and * stay one list", "- a\n* b", [ul("a", "b")]],
    ["single ordered item", "1. a", [ol("a")]],
    ["multiple ordered items", "1. a\n2. b", [ol("a", "b")]],
    ["multi-digit number", "10. a", [ol("a")]],
    ["any starting number works", "5. a\n9. b", [ol("a", "b")]],

    //switching kinds
    ["unordered then ordered", "- a\n1. b", [ul("a"), ol("b")]],
    ["ordered then unordered", "1. a\n- b", [ol("a"), ul("b")]],

    //neighbors, no blank lines
    ["paragraph then list", "a\n- b", [p("a"), ul("b")]],
    ["list then paragraph", "- a\nb", [ul("a"), p("b")]],
    ["heading then list", "# T\n- a", [h(1, "T"), ul("a")]],
    ["list then heading", "- a\n# T", [ul("a"), h(1, "T")]],
    ["list then rule", "- a\n---", [ul("a"), hr()]],
    ["quote then list", "> a\n- b", [q("a"), ul("b")]],
    ["list then quote", "- a\n> b", [ul("a"), q("b")]],

    //blank lines
    ["blank line splits lists", "- a\n\n- b", [ul("a"), ul("b")]],

    //content stays raw
    ["inline markup is not parsed", "- **a**", [ul("**a**")]],
    ["text after first marker is kept", "3. a. b", [ol("a. b")]],

    //near misses (should NOT be lists)
    ["no space after dash", "-a", [p("-a")]],
    ["no space after period", "1.a", [p("1.a")]],
    ["period without digits", ". a", [p(". a")]],
    ["indented marker is a paragraph", "  - a", [p("  - a")]],

    //documented quirks
    ["marker with no text", "- ", [ul("")]],
    ["asterisk rule is a list in v1", "* * *", [ul("* *")]],
];
const codeCases = [
    // basics
    ["no language", "```\nhello\n```", [code(null, "hello")]],
    ["with language", "```js\nconst a = 1;\n```", [code("js", "const a = 1;")]],
    ["multiple lines", "```\na\nb\n```", [code(null, "a\nb")]],
    ["empty block", "```\n```", [code(null, "")]],
    ["language label is trimmed", "``` js \nx\n```", [code("js", "x")]],

    // contents stay literal
    ["blank line inside is kept", "```\na\n\nb\n```", [code(null, "a\n\nb")]],
    ["indentation is kept", "```\n  indented\n```", [code(null, "  indented")]],
    [
        "markdown inside stays literal",
        "```\n# not a heading\n- not a list\n> not a quote\n---\n```",
        [code(null, "# not a heading\n- not a list\n> not a quote\n---")],
    ],

    // neighbors, no blank lines
    ["paragraph then code", "a\n```\nb\n```", [p("a"), code(null, "b")]],
    ["code then paragraph", "```\nb\n```\na", [code(null, "b"), p("a")]],
    ["list then code", "- a\n```\nb\n```", [ul("a"), code(null, "b")]],
    ["quote then code", "> a\n```\nb\n```", [q("a"), code(null, "b")]],
    [
        "heading, code, heading",
        "# T\n```\na\n```\n# U",
        [h(1, "T"), code(null, "a"), h(1, "U")],
    ],
    [
        "two code blocks",
        "```\na\n```\n\n```\nb\n```",
        [code(null, "a"), code(null, "b")],
    ],

    // closing fence and unclosed fences
    ["closing fence with trailing spaces", "```\na\n```  ", [code(null, "a")]],
    ["unclosed fence runs to the end", "```\na\nb", [code(null, "a\nb")]],
    ["unclosed fence keeps its language", "```js\na", [code("js", "a")]],

    // near misses (should NOT be code blocks)
    ["inline code is a paragraph", "`code`", [p("`code`")]],
    ["two backticks is a paragraph", "``", [p("``")]],
    ["fence in the middle of a line", "text ``` more", [p("text ``` more")]],
];

//main test loops
//paragraphs
for(const [name, input, expected] of paragraphCases){
    test(`Paragraph test: ${name}`, ()=>{
        assert.deepEqual(parseBlocks(input), expected);
    });
}
//headers
for(const [name, input, expected] of headingCases){
    test(`Header test: ${name}`, ()=>{
        assert.deepEqual(parseBlocks(input), expected);
    });
}
//blockquotes
for(const [name, input, expected] of blockquoteCases){
    test(`Blockquote test: ${name}`, ()=>{
        assert.deepEqual(parseBlocks(input), expected);
    });
};
//horizontal row
for(const [name, input, expected] of hrCases){
    test(`HR test: ${name}`, ()=>{
        assert.deepEqual(parseBlocks(input), expected);
    });
}
//lists
for(const [name, input, expected] of listCases){
    test(`List test: ${name}`, ()=>{
        assert.deepEqual(parseBlocks(input), expected);
    });
}
//code
for (const [name, input, expected] of codeCases) {
    test(`Code test: ${name}`, () => {
        assert.deepEqual(parseBlocks(input), expected);
    });
}