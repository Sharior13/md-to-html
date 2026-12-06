#!/usr/bin/env node
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { parse, join, resolve, dirname } from "node:path";
import { convert } from "../src/index.js";

const HELP = `Usage: mdhtml <input.md> [options]
Writes <input>.html next to the input file by default.

Options:
    -o, --output <file>     Write to this file instead. Missing folders are created.
    -p, --print             Print the HTML to the terminal instead of writing a file.
    -h, --help              Show this help message.
    -v, --version           Show the version.`;
const fail = (msg) =>{
    console.error(`Error: ${msg}`);
    process.exitCode = 1;
};
const main = async ()=>{
    const args = process.argv.slice(2);

    //help and version
    if(args.includes("-h") || args.includes("--help")){
        console.log(HELP);
        return;
    }
    if(args.includes("-v") || args.includes("--version")){
        const pkg = JSON.parse(
            await readFile(new URL("../package.json", import.meta.url), "utf8")
        );
        console.log(pkg.version);
        return;
    }

    //read the flags
    let inputPath = null;
    let outputPath = null;
    let print = false;

    for(let i=0; i<args.length; i++){
        if(args[i] === "-p" || args[i] === "--print"){
            print = true;
        }
        else if(args[i] === "-o" || args[i] === "--output"){
            outputPath = args[i+1];
            //skip file name
            i++;
            if(outputPath === undefined || outputPath.startsWith("-")){
                return fail("-o needs a file name.");
            }
        }
        else if(args[i].startsWith("-")){
            return fail(`Unknown option: ${args[i]}.`);
        }
        else if(inputPath === null){
            inputPath = args[i];
        }
        else{
            return fail("Only one input file is supported for now.");
        }
    }
    //check combination
    if(inputPath === null){
        return fail("No input file given.\n\n" + HELP);
    }
    if(print && outputPath !== null){
        return fail("Use either -p or -o, not both.");
    }

    //default output
    if(outputPath === null){
        const { dir, name } = parse(inputPath);
        outputPath = join(dir, name + ".html");
    }
    if(!print && resolve(outputPath) === resolve(inputPath)){
        return fail("The output would overwrite the input file.");
    }

    const md = await readFile(inputPath, "utf8");
    const html = convert(md);
    
    if(print){
        console.log(html);
    }
    else{
        await mkdir(dirname(outputPath), { recursive: true });
        await writeFile(outputPath, html);
        console.log(`Wrote the .html file to ${outputPath}.`);
    }
};

main().catch((err)=>{
    if(err.code === "ENOENT"){
        fail(`File or folder not found: ${err.path}`);
    }
    else if(err.code === "EACCES" || err.code === "EPERM"){
        fail(`Permission denied: ${err.path}`);
    }
    else if(err.code === "EISDIR"){
        fail(`${err.path} is a folder, not a file.`);
    }
    else{
        fail(err.message);
    }
});