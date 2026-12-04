import { test } from "node:test";
import assert from "node:assert/strict";
import { parseBlocks } from "../src/parser.js";
import { p, h } from "./helpers.js";

//table driven test
//variables: case name, test input, expected output
const paraCases = [
    ["single line", "hello", [p("hello")]],
    ["joined line", "a\nb", [p("a b")]],
    ["blank line splits", "a\n\nb", [p("a"), p("b")]],
    ["empty input", "", []],
];
const headCases = [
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

//main test loops
//paragraphs
for(const [name, input, expected] of paraCases){
    test(`Paragraph test: ${name}`, ()=>{
        assert.deepEqual(parseBlocks(input), expected);
    });
}
//headers
for(const [name, input, expected] of headCases){
    test(`Header test: ${name}`, ()=>{
        assert.deepEqual(parseBlocks(input), expected);
    });
}