/*
 * Author: Patrick Malufau
 * File: dom.mjs (JS module)
 * 
 * I make these for all projects I do
 * using HTML & JavaScript, just super
 * duper easy utility functions, and some
 * JSON to remove the ickiness of magic strings
 */
// Globals
/** @type {Array<() => void>} */
export const g_animationFrameSubscriptions = new Array();
let g_animationFrameActive = false;
/** @type {HTMLHtmlElement} */
let g_rootElement = null;

// Imports
import * as data from "./data.mjs";
import { g_selectors } from "./site.mjs";

export const g_tag = data.deepFreeze({
    SECTION: "section",
    IMAGE: "img",
    HEADER: "h1",
    PARAGRAPH: "p",
    BUTTON: "button",
    HTML: "html",
    DIVISION: "div"
});

export const g_event = data.deepFreeze({
    DOM_LOADED: "DOMContentLoaded",
    CLICK: "click",
    MEDIA_ENDED: "ended",
    ANIMATION_ENDED: "animationend",

    OPTIONS_ONCE: {once: true}
});

/**
 * @typedef {{[qualified_name: string]: string}} attributes_t 
 */
// Functions
/**
 * Sets the attributes of an HTML element
 * using the specified qualified name & value
 * pair attributes object
 * @param {HTMLElement} element 
 * @param {attributes_t} attributes 
 */
export function setAttributes(element, attributes) {
    for (const qualifiedName in attributes) {
        if (typeof qualifiedName != "string") continue;
        const value = attributes[qualifiedName];
        element.setAttribute(qualifiedName, value);
    }
}

/**
 * Create an HTML element with an optional
 * parent and attributes object
 * @param {keyof HTMLElementTagNameMap} tagName 
 * @param {HTMLElement?} parent 
 * @param {attributes_t?} attributes 
 * @returns {HTMLElement} 
 */
export function createElement(
    tagName, 
    parent,
    attributes
) {
    const element = document.createElement(tagName);
    if (parent instanceof HTMLElement) {
        parent.appendChild(element);
    }
    if (typeof attributes == "object") {
        setAttributes(element, attributes);
    }
    return element;
}

/**
 * A recursive frame request function with 
 * the base case being that there are active 
 * animation frame subscriptions
 * @returns {void} 
 */
export function recurseAnimationFrame() {
    if (g_animationFrameActive == false) return;
    for (const subscription of g_animationFrameSubscriptions) {
        subscription();
    }
    requestAnimationFrame(recurseAnimationFrame);
}

/**
 * Gets the root element of the
 * active Document Object Model
 * @returns {HTMLHtmlElement} 
 */
export function getRootElement() {
    if (g_rootElement != null) return g_rootElement;
    const rootElement = document.querySelector(g_tag.HTML);
    if (!(rootElement instanceof HTMLHtmlElement))
        console.warn("Bad DOM root element queried, but keeping!");
    if (rootElement == null)
        throw new Error("Failed to locate DOM root element!");
    g_rootElement = rootElement;
    return rootElement;
}

/**
 * Subscribe to animation frame updates,
 * there is internal state relating to
 * how many subscriptions and if frames
 * are being listened to
 * @param {() => void} callback 
 */
export function subscribeToAnimationFrame(
    callback
) {
    g_animationFrameSubscriptions.push(callback);
    if (g_animationFrameActive == false) {
        g_animationFrameActive = true;
        recurseAnimationFrame();
    }
}
/**
 * Unsubscribe to animation frame updates,
 * there is internal state relating to
 * how many subscriptions and if frames
 * are being listened to
 * @param {() => void} callback 
 */
export function unsubscribeToAnimationFrame(
    callback
) {
    const subscriptions = g_animationFrameSubscriptions;
    subscriptions.splice(
        subscriptions.indexOf(callback), 1
    );
    if (subscriptions.length <= 0) {
        g_animationFrameActive = false;
    }
}

/**
 * Creates an HTML audio
 * @param {string} path 
 * @param {number} volume 
 * @param {number} playbackRate 
 * @param {(audio: HTMLAudioElement) => void} onEnded 
 * @param {HTMLElement?} parent 
 * @param {AddEventListenerOptions?} onEndedOptions 
 * @returns {HTMLAudioElement} 
 */
export function createAudio(path, volume, playbackRate, onEnded, parent, onEndedOptions) {
    /** @type {HTMLAudioElement} */
    const audio = createElement("audio");
    audio.src = path;
    audio.volume = volume;
    audio.playbackRate = playbackRate;
    if (!(parent instanceof HTMLElement)) {
        parent = document.body;
    }
    parent.appendChild(audio);
    audio.addEventListener(g_event.MEDIA_ENDED, () => {
        if (onEnded == null)
            return;
        onEnded(audio);
    }, onEndedOptions);
    return audio;
}

/**
 * Immediately plays an HTML
 * audio once within the DOM's
 * body
 * @param {string} path 
 * @param {number} volume 
 * @param {number} playbackRate 
 */
export function playAudio(path, volume, playbackRate) {
    createAudio(path, volume, playbackRate, (audio) => {
        audio.remove();
    }, document.body, g_event.OPTIONS_ONCE).play();
}