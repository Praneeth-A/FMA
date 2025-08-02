export function isValidEmail(email: string): boolean {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email.toLowerCase());
}

export function isStrongPassword(password: string): boolean {
  // Minimum 6 chars, at least one uppercase, one lowercase, one digit
  const re = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{6,}$/;
  return re.test(password);
}

export function isPositiveNumber(value: number): boolean {
  return typeof value === 'number' && value > 0;
}
