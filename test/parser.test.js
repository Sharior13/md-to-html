import { test } from "node:test";
import assert from "node:assert/strict";
import { parseBlocks } from "../src/parser.js";
import { p, h, q, hr } from "./helpers.js";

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