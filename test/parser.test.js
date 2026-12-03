import { test } from "node:test";
import assert from "node:assert/strict";
import { parseBlocks } from "../src/parser.js";
import { p } from "./helpers.js";

//table driven test
//variables: case name, test input, expected output
const cases = [
    ["single line", "hello", [p("hello")]],
    ["joined line", "a\nb", [p("a b")]],
    ["blank line splits", "a\n\nb", [p("a"), p("b")]],
    ["empty input", "", []],
];

//main test loop
for(const [name, input, expected] of cases){
    //paragraphs
    test(`Paragraph test: ${name}`, ()=>{
        assert.deepEqual(parseBlocks(input), expected);
    });
}