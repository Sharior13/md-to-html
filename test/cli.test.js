import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, rm, writeFile, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const CLI = fileURLToPath(new URL("../bin/cli.js", import.meta.url));

//runs the CLI like a user would, without needing npm link
const run = (...args) =>
    spawnSync(process.execPath, [CLI, ...args], { encoding: "utf8" });

describe("CLI", ()=>{
    let dir;

    before(async ()=>{
        dir = await mkdtemp(join(tmpdir(), "mdhtml-"));
    });
    after(async ()=>{
        await rm(dir, { recursive: true, force: true });
    });

    const makeMd = async (name, content)=>{
        const path = join(dir, name);
        await writeFile(path, content);
        return path;
    };

    test("--version prints the package version", async ()=>{
        const pkg = JSON.parse(
            await readFile(new URL("../package.json", import.meta.url), "utf8")
        );
        const r = run("--version");
        assert.equal(r.status, 0);
        assert.equal(r.stdout.trim(), pkg.version);
    });

    test("--help shows usage", ()=>{
        const r = run("--help");
        assert.equal(r.status, 0);
        assert.ok(r.stdout.includes("Usage"));
    });

    test("no arguments fails", ()=>{
        const r = run();
        assert.equal(r.status, 1);
        assert.ok(r.stderr.includes("No input file"));
    });

    test("missing file fails", ()=>{
        const r = run(join(dir, "missing.md"));
        assert.equal(r.status, 1);
        assert.ok(r.stderr.includes("not found"));
    });

    test("unknown option fails", async ()=>{
        const input = await makeMd("opt.md", "# Hi");
        const r = run(input, "--nope");
        assert.equal(r.status, 1);
        assert.ok(r.stderr.includes("Unknown option"));
    });

    test("-p and -o together fail", async ()=>{
        const input = await makeMd("both.md", "# Hi");
        const r = run(input, "-p", "-o", join(dir, "x.html"));
        assert.equal(r.status, 1);
        assert.ok(r.stderr.includes("not both"));
    });

    test("writes input.html next to the input by default", async ()=>{
        const input = await makeMd("notes.md", "# Hi");
        const r = run(input);
        assert.equal(r.status, 0);
        assert.equal(await readFile(join(dir, "notes.html"), "utf8"), "<h1>Hi</h1>");
    });

    test("-p prints the html and writes no file", async ()=>{
        const input = await makeMd("print.md", "# Hi");
        const r = run(input, "-p");
        assert.equal(r.status, 0);
        assert.equal(r.stdout, "<h1>Hi</h1>\n");
        await assert.rejects(readFile(join(dir, "print.html")));
    });

    test("-o creates missing folders", async ()=>{
        const input = await makeMd("nested.md", "# Hi");
        const out = join(dir, "a", "b", "out.html");
        const r = run(input, "-o", out);
        assert.equal(r.status, 0);
        assert.equal(await readFile(out, "utf8"), "<h1>Hi</h1>");
    });

    test("refuses to overwrite the input file", async ()=>{
        const input = await makeMd("keep.md", "# Hi");
        const r = run(input, "-o", input);
        assert.equal(r.status, 1);
        assert.ok(r.stderr.includes("overwrite"));
        assert.equal(await readFile(input, "utf8"), "# Hi");
    });
});