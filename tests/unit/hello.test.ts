import { describe, it, expect } from 'vitest';
import { hello } from '../../src/hello';

describe('hello function', () => {
  it('should return "hi" when called', () => {
    // Arrange
    const expectedGreeting = 'hi';

    // Act
    const result = hello();

    // Assert
    expect(result).toBe(expectedGreeting);
  });
});