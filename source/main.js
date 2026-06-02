/*
    Author: Patrick Malufau
    File: main.js (JS)
    Description:
    "entrypoint" for history project
*/
// Globals
// Imports
import * as data from "./modules/data.mjs";
import * as dom from "./modules/dom.mjs";
import * as site from "./modules/site.mjs";

// Functions
async function main() {
    await site.initialize();
    site.start();
}

document.addEventListener(dom.g_event.DOM_LOADED, main, dom.g_event.OPTIONS_ONCE);