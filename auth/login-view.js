/** Login-page view after signup. The email stays out of the URL. */

export function pendingLoginEmailKey() {
  return "korean-site-auth-login-email";
}

export function registeredLoginPath(href) {
  const url = new URL(href, "http://127.0.0.1");
  url.searchParams.delete("email");
  url.searchParams.delete("password");
  url.searchParams.set("registered", "1");
  return url.pathname + url.search + url.hash;
}

export function readRegisteredFlag(href) {
  const url = new URL(href, "http://127.0.0.1");
  return url.searchParams.get("registered") === "1";
}

/**
 * @param {{ signedIn?: boolean, sessionEmail?: string, registered?: boolean, pendingEmail?: string }} input
 * pendingEmail is the address kept in sessionStorage, never a query parameter.
 */
export function loginPageView(input = {}) {
  const pending = typeof input.pendingEmail === "string" ? input.pendingEmail : "";
  const sessionEmail = typeof input.sessionEmail === "string" ? input.sessionEmail : "";
  if (input.signedIn) {
    return {
      mode: "signed-in",
      email: sessionEmail,
      password: "",
      showCredentials: false,
      showRegister: false,
      showLogin: false,
      notice: "",
    };
  }
  if (input.registered) {
    return {
      mode: "login",
      email: pending,
      password: "",
      showCredentials: true,
      showRegister: false,
      showLogin: true,
      notice: "registered",
    };
  }
  return {
    mode: "register-login",
    email: pending,
    password: "",
    showCredentials: true,
    showRegister: true,
    showLogin: true,
    notice: "",
  };
}
