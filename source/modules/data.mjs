/*
 * Author: Patrick Malufau
 * File: data.mjs (JS module)
 * 
 * Data related utilities
 */
// Globals
// Functions
/**
 * Formats the provided string template
 * @param {string} template 
 * @param {...any} replacements 
 * @returns {string} 
 */
export function formatString(template, ...replacements) {
    let result = template;
    for (const argument of replacements) {
        result = result.replace(g_configuration.FORMAT_SPECIFIER, argument);
    }
    return result;
}

/**
 * Deep freezes a JavaScript object
 * using the Object.freeze method
 * @template T 
 * @param {T} object 
 * @returns {Readonly<T>} 
 */
export function deepFreeze(object) {
    for (const key of Object.keys(object)) {
        const value = object[key];
        if (typeof value == "object") deepFreeze(value);
    }
    return Object.freeze(object);
}

export const g_configuration = deepFreeze({
    FORMAT_SPECIFIER: "{}",

    CLEAN_REGEX: "\n",
    CLEAN_REGEX_REPLACEMENT: "",

    KEY_UNIQUE_CHARACTER: "$",
    KEY_WRAP_CHARACTER: "(",
    KEY_WRAP_END_CHARACTER: ")",
    KEY_EXCLUSION: "comment"
});

/**
 * Loads a JSON object under the
 * specified path, using fetch
 * @param {string} path 
 * @return {object?} 
 */
export async function loadJSON(path) {
    const jsonResponse = await fetch(path);
    if (!jsonResponse.ok) {
        console.error(`Failed to load JSON file at (${path})`);
        return null;
    }
    return await jsonResponse.json();
}

/**
 * Parses a Character Large Object into
 * string key-value pairs for easy
 * lookups
 * @param {string} clob 
 * @returns {{[key: string]: string}} 
 */
export async function parseCharacterLargeObject(clob) {
    // PAT-TODO: HEAVILLLLLYYYYYYY nested, but fix later. maybe
    /** @type {{[key: string]: string}} */
    const data = {};
    let key = "";
    let value = "";
    let parsingKey = false;
    let parsingValue = false;
    for (let characterIndex = 0; characterIndex < clob.length; characterIndex ++) {
        const character = clob.charAt(characterIndex);
        const nextCharacterIndex = characterIndex + 1;
        if (clob.length <= nextCharacterIndex) break;
        const nextCharacter = clob.charAt(characterIndex + 1);
        if (
            character == g_configuration.KEY_UNIQUE_CHARACTER &&
            nextCharacter == g_configuration.KEY_WRAP_CHARACTER
        ) {
            if (parsingValue) data[key] = value.replace(
                g_configuration.CLEAN_REGEX, 
                g_configuration.CLEAN_REGEX_REPLACEMENT
            );
            parsingKey = true;
            parsingValue = false;
            key = "";
            value = "";
            characterIndex ++;
            continue;
        }
        if (
            character == g_configuration.KEY_WRAP_END_CHARACTER &&
            nextCharacter == g_configuration.KEY_UNIQUE_CHARACTER &&
            key !== g_configuration.KEY_EXCLUSION
        ) {
            parsingKey = false;
            parsingValue = true;
            characterIndex ++;
            continue;
        }
        if (parsingKey) {
            key = key + character;
        }
        if (parsingValue) {
            value = value + character;
        }
    }
    console.log(data);
    return data;
}

/**
 * Loads and parses a Character Large Object
 * under the specified path, using fetch
 * @param {string} path 
 * @returns {{[key: string]: string}} 
 */
export async function loadCharacterLargeObject(path) {
    const clobResponse = await fetch(path);
    if (!clobResponse.ok) {
        console.error(`Failed to load Character Large Object file at (${path})`);
        return null;
    }
    return parseCharacterLargeObject(await clobResponse.text());
}

/**
 * Creates Comma-Separated-Values
 * based on the "variable arguments"
 * provided
 * @param {...any} values 
 * @returns {string} 
 */
export function assembleCSV(...values) {
    // PAT-TODO: gonna be pretty crappy implementation, but fine for now
    let result = "";
    for (let index = 0; index < values.length; index++) {
        const value = values[index];
        result = (index < values.length - 1) ?
                 result + `${value},`    :
                 result + `${value}`;
    }
    return result;
}