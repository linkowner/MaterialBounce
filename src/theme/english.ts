// Display only. The module id sent to the client is never changed. The entries
// are verbatim from LiquidBounce 43a2a7e8/src/main/resources/resources/
// liquidbounce/lang/en_us.json; keys are stripped of their common prefix/suffix.
import official from './english-module-descriptions.json';
const descriptions: Readonly<Record<string, string>> = official;
export function englishModuleDescription(name: string, fallback: string): string {
    // Stock resource paths normally lower the leading character. Preserve case
    // for acronym/legacy keys and return host wording for add-ons or unknowns.
    const slug = name.charAt(0).toLowerCase() + name.slice(1);
    for (const key of [slug, name]) {
        if (Object.hasOwn(descriptions, key)) return descriptions[key];
    }
    return fallback;
}
