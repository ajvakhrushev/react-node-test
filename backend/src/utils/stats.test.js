const { mean } = require('./stats');

describe('mean', () => {
  it('should return the mean of an array of numbers', () => {
    const numbers = [1, 2, 3, 4, 5];
    const result = mean(numbers);
    expect(result).toBe(3); // (1 + 2 + 3 + 4 + 5) / 5 = 3
  });

  it('should return the mean of an array with one number', () => {
    const numbers = [10];
    const result = mean(numbers);
    expect(result).toBe(10); // 10 / 1 = 10
  });

  it('should return NaN for an empty array', () => {
    const numbers = [];
    const result = mean(numbers);
    expect(result).toBeNaN(); // No numbers to calculate mean
  });

  it('should handle an array with negative numbers', () => {
    const numbers = [-3, -6, -9];
    const result = mean(numbers);
    expect(result).toBe(-6); // (-3 + -6 + -9) / 3 = -6
  });

  it('should handle an array with floating-point numbers', () => {
    const numbers = [1.5, 2.5, 3.5];
    const result = mean(numbers);
    expect(result).toBeCloseTo(2.5); // (1.5 + 2.5 + 3.5) / 3 = 2.5
  });
});
