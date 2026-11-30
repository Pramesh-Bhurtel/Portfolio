/**
 * P4 — Contact Form Validation property-based tests
 * Validates: Requirements 11.5, 11.6
 *
 * Tests the pure validator functions exported from contact.js using
 * Vitest + fast-check to verify correctness across all inputs.
 */

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { isNonEmpty, isValidEmail } from '../../src/js/modules/contact.js';

describe('P4 — Contact Form Validation', () => {

  // -------------------------------------------------------------------------
  // isNonEmpty()
  // -------------------------------------------------------------------------

  describe('isNonEmpty()', () => {
    it('returns false for empty string', () => {
      expect(isNonEmpty('')).toBe(false);
    });

    it('returns false for whitespace-only strings', () => {
      expect(isNonEmpty('   ')).toBe(false);
      expect(isNonEmpty('\t\n')).toBe(false);
    });

    it('returns false for non-string values', () => {
      expect(isNonEmpty(null)).toBe(false);
      expect(isNonEmpty(undefined)).toBe(false);
      expect(isNonEmpty(42)).toBe(false);
    });

    it('returns true for any non-empty non-whitespace string', () => {
      // Property: for all strings with at least one non-whitespace character, isNonEmpty returns true
      // Validates: Requirements 11.5, 11.6
      fc.assert(
        fc.property(
          fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
          (s) => isNonEmpty(s) === true
        )
      );
    });

    it('returns false for all whitespace-only strings (property)', () => {
      // Property: strings consisting only of whitespace characters always fail isNonEmpty
      // Validates: Requirements 11.5, 11.6
      fc.assert(
        fc.property(
          // Build whitespace-only strings by repeating whitespace chars
          fc.array(fc.constantFrom(' ', '\t', '\n', '\r'), { minLength: 1, maxLength: 20 })
            .map(chars => chars.join('')),
          (s) => isNonEmpty(s) === false
        )
      );
    });
  });

  // -------------------------------------------------------------------------
  // isValidEmail()
  // -------------------------------------------------------------------------

  describe('isValidEmail()', () => {
    it('accepts valid email addresses', () => {
      expect(isValidEmail('contact@prameshbhurtel.com.np')).toBe(true);
      expect(isValidEmail('test@example.com')).toBe(true);
      expect(isValidEmail('user.name+tag@domain.co.uk')).toBe(true);
    });

    it('rejects invalid email formats', () => {
      expect(isValidEmail('')).toBe(false);
      expect(isValidEmail('notanemail')).toBe(false);
      expect(isValidEmail('@nodomain.com')).toBe(false);
      expect(isValidEmail('noatsign.com')).toBe(false);
      expect(isValidEmail('missing@tld')).toBe(false);
      expect(isValidEmail('spaces in@email.com')).toBe(false);
    });

    it('property: valid email pattern always passes (localpart@domain.tld)', () => {
      // Property: any string of the form localpart@domain.tld (no spaces, with dot in domain)
      // that matches the validator's own regex should always pass.
      // Uses fc.stringMatching to generate emails from the same character class the
      // validator uses: [^\s@]+@[^\s@]+\.[^\s@]+
      // Validates: Requirements 11.5, 11.6
      fc.assert(
        fc.property(
          fc.stringMatching(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9-]+\.[a-zA-Z]{2,}$/),
          (email) => isValidEmail(email) === true
        ),
        { numRuns: 200 }
      );
    });

    it('property: strings without @ always fail', () => {
      // Property: any string without an @ symbol can never be a valid email
      // Validates: Requirements 11.5, 11.6
      fc.assert(
        fc.property(
          fc.string().filter(s => !s.includes('@')),
          (s) => isValidEmail(s) === false
        )
      );
    });
  });

});
