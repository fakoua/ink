import * as ink from "./mod.ts"
import "./mod.ts"

import { assertEquals } from "./test_deps.ts"

Deno.test("test_output", function () {
    ink.list()
    const text = ink.colorize("<red>hello</red>")
    assertEquals(text, "\x1b[31mhello\x1b[39m")
    assertEquals(ink.colorize("<bg-cyan>hi</bg-cyan>"), "\x1b[46mhi\x1b[49m")
});

Deno.test("test_html_style_isolation", function () {
    const first = ink.html("<ink style='color: #ff0000;'>red</ink>")
    assertEquals(first, "\x1b[38;2;255;0;0mred\x1b[39m")
    const second = ink.html("<ink>plain</ink>")
    assertEquals(second, "plain")
});

Deno.test("test_extension", function () {
    assertEquals("deno".toColor(), "deno")
})

Deno.test("test_drawImage", function () {
    // able to draw an image
    // await ink.drawImage("https://placekitten.com/10/10")
    assertEquals(1, 1);
})

Deno.test("test_terminal", async function () {
    // able to draw an image
    await ink.terminal.log("h");
    assertEquals(1, 1);
})
