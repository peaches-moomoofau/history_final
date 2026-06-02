/*
 * Author: Patrick Malufau
 * File: language.mjs (JS module)
 * 
 * Language localization module
 */
/**
 * @typedef {{[translation_key: string]: string}} translations_t 
 */
// Globals
/** @type {translations_t} */
export let g_translations = null;
/** @type {translations_t} */
export let g_clobTranslations = null;
/** @type {string?} */
export let g_languageCode = null;

// Imports
import * as data from "./data.mjs";
import * as dom from "./dom.mjs";

/**
 * @typedef {string[]} language_codes_t 
 */
// Functions
/**
 * Loads all the string translations
 * using the language code found via.
 * scraping the DOM
 */
export async function loadTranslations() {
    if (g_translations != null) {
        console.warn("Language has already been loaded");
        return;
    }
    /** @type {language_codes_t} */
    const supportedLanguageCodes = await data.loadJSON("assets/language_codes.json");
    const languageCode = dom.getRootElement().lang;
    if (!supportedLanguageCodes.includes(languageCode)) {
        throw new Error(`Language is unsupported: ${languageCode}`);
    }
    g_languageCode = languageCode;
    g_translations = await data.loadJSON(`assets/language/${languageCode}.json`);
    g_clobTranslations = await data.loadCharacterLargeObject(`assets/language/${languageCode}.clob`);
}

/**
 * Gets a string translation from the
 * language actively loaded
 * @param {string} translationKey 
 * @returns {string} 
 */
export function getTranslation(translationKey) {
    if (g_translations == null) return translationKey;
    const translation = g_translations[translationKey];
    if (translation == null) return translationKey;
    return g_translations[translationKey];
}

/**
 * Gets a large localized string object
 * from the language actively loaded
 * @param {string} translationKey 
 * @returns {string} 
 */
export function getCharacterLargeObjectTranslation(translationKey) {
    if (g_clobTranslations == null) return translationKey;
    const translation = g_clobTranslations[translationKey];
    if (translation == null) return translationKey;
    return g_clobTranslations[translationKey];
}

/**
 * Assigns string translation to any
 * DOM elements that can be found with
 * the provided query selector
 * @param {string} translationKeyQualifiedName 
 * @param {string} clobKeyQualifiedName 
 */
export function assignTranslations(translationKeyQualifiedName, clobKeyQualifiedName) {
    const elements = document.querySelectorAll(`*[${translationKeyQualifiedName}]`);
    for (const element of elements) {
        element.textContent = getTranslation(
            element.getAttribute(translationKeyQualifiedName)
        );
    }
    const textBlocks = document.querySelectorAll(`*[${clobKeyQualifiedName}]`);
    for (const textBlock of textBlocks) {
        textBlock.innerHTML = getCharacterLargeObjectTranslation(
            textBlock.getAttribute(clobKeyQualifiedName)
        );
    }
}