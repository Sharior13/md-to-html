import { parseBlocks } from "./parser.js";
import { renderBlocks } from "./renderer.js";

export const convert = (md)=>{
    return renderBlocks(parseBlocks(md.replaceAll("\r\n", "\n")));
};