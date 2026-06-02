/*
 * Author: Patrick Malufau
 * File: figures.mjs (JS module)
 * 
 * Managing historical figures using
 * JSON :)
 */
/**
 * @typedef {{
 *      name: {
 *          first: string,
 *          middle: string,
 *          last: string,
 *          full: string
 *      },
 *      theme: {
 *          root_properties: {[property: string]: string}
 *      },
 *      head_bust: {
 *          url: string,
 *          view: string,
 *          width: string,
 *          height: string
 *      },
 *      background_urls: string[],
 *      introduction: string,
 *      information: string[],
 *      lifespan: {
 *          birth: {
 *              date: string,
 *              location: string
 *          },
 *          death: {
 *              date: string,
 *              reason: string,
 *              location: string
 *          },
 *          guardians: string[]
 *      },
 *      sources: {alias: string, url: string}[]
 * }} figure_t
 * @typedef {figure_t[]} figures_t
 */
// Globals
// Imports
import * as data from "./data.mjs";
import * as dom from "./dom.mjs";
import * as language from "./language.mjs";
import { updatePagesDisplay } from "./site.mjs";

export const g_attributes = data.deepFreeze({
    TEMPLATE_STYLE: "background-image: linear-gradient(rgba(255, 255, 255, 0.5)), {};",

    CONTAINER: {class: "section-figure scripted"},
    HEAD_BUST: {class: "image-head-bust"},
    BACKGROUND: {class: "image-background"},
    NAME: {class: "text-introduction"},
    PERIOD: {class: "text-period"}
});

// Functions
/**
 * Generates an HTML display based
 * off the figure JSON provided
 * @param {figure_t} figure 
 * @param {number} period 
 * @returns {HTMLButtonElement} 
 */
export function generateFigureDisplay(figure, period) {
    const container = dom.createElement(
        dom.g_tag.BUTTON, null, 
        g_attributes.CONTAINER
    );
    dom.setAttributes(container, {
        style: data.formatString(
            g_attributes.TEMPLATE_STYLE, 
            data.assembleCSV(...figure.background_urls)
        )
    });
    const headBust = dom.createElement(
        dom.g_tag.IMAGE, container,
        g_attributes.HEAD_BUST
    );
    headBust.src = figure.head_bust.url;
    headBust.style.setProperty("width", figure.head_bust.width);
    headBust.style.setProperty("height", figure.head_bust.height);
    headBust.style.setProperty("view", figure.head_bust.height);
    headBust.style.setProperty("object-fit", figure.head_bust.view);
    dom.createElement(
        dom.g_tag.HEADER, container,
        g_attributes.NAME
    ).innerHTML = language.getCharacterLargeObjectTranslation(
        figure.introduction
    );
    dom.createElement(
        dom.g_tag.PARAGRAPH, container,
        g_attributes.PERIOD
    ).textContent = data.formatString(
        language.getTranslation("page.figures.period"),
        period 
    );
    return container;
}

/**
 * Loads and generates figure displays
 * @param {HTMLElement} parent 
 * @returns {Promise<figures_t>} 
 */
export async function loadFigures(parent) {
    /** @type {figures_t} */
    const figures = await data.loadJSON("assets/data/figures.json");
    for (let figureIndex = 0; figureIndex < figures.length; figureIndex ++) {
        const figureDisplay = generateFigureDisplay(
            figures[figureIndex], figureIndex + 1
        );
        parent.appendChild(figureDisplay);
        figureDisplay.addEventListener("mousedown", () => {
            dom.playAudio("assets/audio/button_active.wav", 1, 1);
        });
        figureDisplay.addEventListener("mouseenter", () => {
            dom.playAudio("assets/audio/button_hover.wav", 1, 1);
        });
        figureDisplay.addEventListener("mouseleave", () => {
            dom.playAudio("assets/audio/button_dehover.wav", 1, 1);
        });
    }
    return figures;
}