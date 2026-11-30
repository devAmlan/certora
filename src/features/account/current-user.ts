export type LoginProvider = "google";

// ponytail: static signed-in user until GET /auth/me exists
export const CURRENT_USER = {
	firstName: "Amlan",
	lastName: "Sahoo",
	email: "amlan@example.com",
	hasPassword: true,
	connectedProviders: [] as LoginProvider[],
};
