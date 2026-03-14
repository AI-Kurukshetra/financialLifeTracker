function includesAny(source: string, parts: string[]) {
  return parts.some((part) => source.includes(part));
}

export function mapSignupError(message: string) {
  const normalized = message.toLowerCase();
  if (includesAny(normalized, ["user already registered", "already registered", "already exists", "duplicate key"])) {
    return "An account with this email already exists.";
  }
  if (includesAny(normalized, ["password should be at least", "weak password"])) {
    return "Password is too weak. Use at least 6 characters.";
  }
  if (includesAny(normalized, ["invalid email"])) {
    return "Please enter a valid email address.";
  }
  return message;
}

export function mapLoginError(message: string) {
  const normalized = message.toLowerCase();
  if (includesAny(normalized, ["invalid login credentials", "invalid_credentials"])) {
    return "Invalid email or password.";
  }
  if (includesAny(normalized, ["email not confirmed", "email not verified"])) {
    return "Please verify your email before logging in.";
  }
  return message;
}
