const jwtPassword = process.env.JWT_PASSWORD;
if (!jwtPassword) {
    throw new Error("JWT_PASSWORD environment variable is required");
}

export const jwt_PASSWORD = jwtPassword;