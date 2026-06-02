/*
 * Author: Patrick Malufau
 * File: site.mjs (JS module)
 * 
 * Dynamic web-page generation stuff
 */
// Globals
/** @type {HTMLElement[]} */
export let g_scriptedElements = null;
export let g_time = 0;

// Imports
import * as data from "./data.mjs";
import * as dom from "./dom.mjs";
import * as language from "./language.mjs";
import * as figures from "./figures.mjs";

export const g_attributeQualifiedNames = data.deepFreeze({
    TRANSLATION_KEY: "data-translation-key",
    CLOB_KEY: "data-clob-key",
    PAGES_ID: "data-pages-id",
    PAGE_ID: "data-page-id"
});

export const g_selectors = data.deepFreeze({
    SECTION_FIGURES: "#section-figures",
    NAVIGATION_PAGES: `nav[${g_attributeQualifiedNames.PAGES_ID}]`,
    
    TEMPLATE_DIVISION_PAGES: `div[${g_attributeQualifiedNames.PAGES_ID}={}]`,
    TEMPLATE_PAGE: `div[${g_attributeQualifiedNames.PAGE_ID}={}]`,
    TEMPLATE_NAVIGATION_BUTTON: `button[${g_attributeQualifiedNames.PAGE_ID}={}]`
    // PAT-NOTICE: these "templates" must be formatted before queries
});

export const g_pageConfiguration = data.deepFreeze({
    CSS_JAVASCRIPT_TIME: "--javascript-time",
    CSS_PROPERTY_ANIMATION: "animation",
    DEFAULT_PAGE_ID: "figures",

    PAGE_BLOCK: {style: "display: block;"},
    PAGE_NONE: {style: "display: none;"},

    TEMPLATE_TRANSITION_CLASS: "transition {}",
    TEMPLATE_ANIMATION: "animation: var({});"
});

/**
 * @typedef {{id: string, container: HTMLDivElement, navigation_buttons: HTMLButtonElement[]}} page_t
 * @typedef {page_t[]} pages_t
 */
// Functions
/**
 * Updates the display for pages
 * based on the desired page id
 * @param {pages_t} pages 
 * @param {string} desiredPageID 
 */
export function updatePagesDisplay(pages, desiredPageID) {
    for (const page of pages) {
        if (page.id == desiredPageID) {
            dom.setAttributes(page.container, g_pageConfiguration.PAGE_BLOCK);
            continue;
        }
        dom.setAttributes(page.container, g_pageConfiguration.PAGE_NONE);
    }
}

/**
 * Creates logic for the page's navigation 
 * buttons to interact with dynamic pages
 * @param {pages_t} pages 
 * @param {page_t} page 
 */
export function generatePagesNavigation(pages, page) {
    for (const navigationButton of page.navigation_buttons) {
        navigationButton.addEventListener(dom.g_event.CLICK, () => {
            updatePagesDisplay(pages, page.id);
        });
    }
}

/**
 * Dynamically generates navigable pages,
 * standalone logic compared to its plural
 * counter-part
 * @param {HTMLElement} navigationBar 
 * @param {string} pagesID 
 */
export function generatePages(navigationBar, pagesID) {
    const pageDivisions = document.querySelectorAll(
        // PAT-TODO: make string formatting functions
        data.formatString(g_selectors.TEMPLATE_DIVISION_PAGES, pagesID)
    );
    /** @type {pages_t} */
    const pages = [];
    for (const pageDivision of pageDivisions) {
        const pageID = pageDivision.getAttribute(g_attributeQualifiedNames.PAGE_ID);
        const navigationButtons = navigationBar.querySelectorAll(
            data.formatString(g_selectors.TEMPLATE_NAVIGATION_BUTTON, pageID)
        );
        const pageData = {
            id: pageID,
            container: pageDivision,
            navigation_buttons: navigationButtons
        };
        pages.push(pageData);
        generatePagesNavigation(pages, pageData);
    }
    updatePagesDisplay(pages, g_pageConfiguration.DEFAULT_PAGE_ID);
}

/**
 * Dynamically generates navigable pages
 * based off static HTML, it follows my
 * one HTML document rule so... whateva
 */
export function generateNavigation() {
    const navigationBars = document.querySelectorAll(g_selectors.NAVIGATION_PAGES);
    for (const navigationBar of navigationBars) {
        generatePages(navigationBar, navigationBar.getAttribute(g_attributeQualifiedNames.PAGES_ID));
    }
}

/**
 * Updates site
 */
export function update() {
    const time = Date.now();
    dom.getRootElement().style.setProperty(
        g_pageConfiguration.CSS_JAVASCRIPT_TIME,
        time.toString()
    );
    g_time = time;
}

/**
 * Subscribes site updates to animation frames
 */
export function start() {
    g_scriptedElements = document.querySelectorAll(g_selectors.SCRIPTED);
    dom.subscribeToAnimationFrame(update);
}

/**
 * Unsubscribes site updates from animation frames
 */
export function stop() {
    dom.unsubscribeToAnimationFrame(update);
}

/**
 * Plays a predefined CSS animation
 * @param {string} transitionClass 
 * @param {string} transitionAnimationVariable 
 * @param {HTMLElement} parent 
 * @returns {HTMLDivElement} 
 */
export function playTransition(transitionClass, transitionAnimationVariable, parent) {
    const transition = dom.createElement(dom.g_tag.DIVISION, null, {
        class: data.formatString(
            g_pageConfiguration.TEMPLATE_TRANSITION_CLASS,
            transitionClass
        )
    });
    transition.style.setProperty(
        g_pageConfiguration.CSS_PROPERTY_ANIMATION,
        data.formatString(
            g_pageConfiguration.TEMPLATE_ANIMATION,
            transitionAnimationVariable
        )
    );
    transition.addEventListener(dom.g_event.ANIMATION_ENDED, () => {
        transition.remove();
    }, dom.g_event.OPTIONS_ONCE);
    parent.appendChild(transition);
    return transition;
}

/**
 * Initializes logic for static elements of
 * the current Document Object Model,
 * targeting ADA Compliance, localization,
 * and dynamic interactions
 */
export async function initialize() {
    await language.loadTranslations();
    language.assignTranslations(
        g_attributeQualifiedNames.TRANSLATION_KEY,
        g_attributeQualifiedNames.CLOB_KEY
    );
    generateNavigation();
    await figures.loadFigures(document.querySelector(g_selectors.SECTION_FIGURES));
    //playTransition("transition-rufus", "--animation-rufus", document.body);
}