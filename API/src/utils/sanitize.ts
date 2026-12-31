
import sanitizeHtml from 'sanitize-html';

const EXEMPT_FIELDS = new Set([
    'password',
    'password_hash',
    'current_password',
    'new_password',
    'confirm_password',
    'password_confirmation'
]);

const DANGEROUS_KEYS = new Set([
    '__proto__',
    'prototype',
    'constructor'
]);

/**
 * Removes unwanted control characters while preserving
 * normal whitespace and line breaks.
 */
function sanitizeString(value: string): string {
    const cleaned = value.replace(
        /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g,
        ''
    );

    return sanitizeHtml(cleaned, {
        allowedTags: [],
        allowedAttributes: {},
        disallowedTagsMode: 'discard'
    });
}

/**
 * Recursively sanitizes an input value.
 *
 * Supports strings, arrays, and nested objects.
 * Preserves numbers, booleans, null, and other primitives.
 */
export function sanitizeValue(
    value: unknown,
    parentKey?: string
): unknown {

    // Preserve exempt fields exactly as submitted.
    if (parentKey && EXEMPT_FIELDS.has(parentKey.toLowerCase())) {
        return value;
    }

    if (typeof value === 'string') {
        return sanitizeString(value);
    }

    if (Array.isArray(value)) {
        return value.map(item => sanitizeValue(item));
    }

    if (value !== null && typeof value === 'object') {
        const sanitized: Record<string, unknown> = {};

        for (const [key, item] of Object.entries(value)) {
            if (DANGEROUS_KEYS.has(key)) {
                continue;
            }

            sanitized[key] = sanitizeValue(item, key);
        }

        return sanitized;
    }

    return value;
}
