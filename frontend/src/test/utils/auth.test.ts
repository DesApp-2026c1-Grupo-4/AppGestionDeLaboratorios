import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";

const mockFetch = vi.fn();
vi.stubGlobal("fetch", mockFetch);

let mockLocationHref = "";
Object.defineProperty(window, "location", {
  value: { ...window.location, href: "" },
  writable: true,
});

import {
  getCurrentUser,
  getRoleHome,
  login,
  logout,
  getToken,
  getTokenPayload,
  isAuthenticated,
  forgotPassword,
  resetPassword,
} from "../../utils/auth";

beforeEach(() => {
  localStorage.clear();
  mockFetch.mockReset();
  window.location.href = "";
});

describe("getCurrentUser", () => {
  it("retorna null cuando no hay user en localStorage", () => {
    expect(getCurrentUser()).toBeNull();
  });

  it("retorna el usuario parseado cuando existe", () => {
    const user = { role: "Docente", nombre: "Juan" };
    localStorage.setItem("user", JSON.stringify(user));
    expect(getCurrentUser()).toEqual(user);
  });

  it("retorna null si el JSON es invalido", () => {
    localStorage.setItem("user", "not-json");
    expect(getCurrentUser()).toBeNull();
  });
});

describe("getRoleHome", () => {
  it("retorna '/' si no hay usuario", () => {
    expect(getRoleHome()).toBe("/");
  });

  it("retorna ruta de Docente", () => {
    localStorage.setItem("user", JSON.stringify({ role: "Docente" }));
    expect(getRoleHome()).toBe("/docente/mis-pedidos");
  });

  it("retorna ruta de Mantenimiento", () => {
    localStorage.setItem("user", JSON.stringify({ role: "Mantenimiento" }));
    expect(getRoleHome()).toBe("/mantenimiento/pedidos");
  });

  it("retorna ruta de Gestor", () => {
    localStorage.setItem("user", JSON.stringify({ role: "Gestor" }));
    expect(getRoleHome()).toBe("/pedidos");
  });
});

describe("login", () => {
  it("hace fetch a /auth/login y guarda datos", async () => {
    const authResponse = {
      access_token: "token123",
      user: { id: 1, email: "a@a.com", nombre: "A", apellido: "B", rol: "Docente", docenteId: 5 },
    };
    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(authResponse),
    });

    const result = await login("a@a.com", "pass");
    expect(mockFetch).toHaveBeenCalledWith("http://localhost:3000/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "a@a.com", password: "pass" }),
    });
    expect(localStorage.getItem("access_token")).toBe("token123");
    expect(localStorage.getItem("user")).toContain("Docente");
    expect(result).toEqual(authResponse);
  });

  it("lanza error si la respuesta no es ok", async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      json: () => Promise.resolve({ message: "Credenciales inválidas" }),
    });

    await expect(login("a@a.com", "wrong")).rejects.toThrow("Credenciales inválidas");
  });

  it("lanza error generico si no hay mensaje", async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      json: () => Promise.reject(new Error("parse error")),
    });

    await expect(login("a@a.com", "wrong")).rejects.toThrow("Credenciales inválidas");
  });
});

describe("logout", () => {
  it("limpia localStorage y redirige a /login", () => {
    localStorage.setItem("access_token", "tok");
    localStorage.setItem("user", "{}");
    logout();
    expect(localStorage.getItem("access_token")).toBeNull();
    expect(localStorage.getItem("user")).toBeNull();
    expect(window.location.href).toBe("/login");
  });
});

describe("getToken", () => {
  it("retorna null si no hay token", () => {
    expect(getToken()).toBeNull();
  });

  it("retorna el token si existe", () => {
    localStorage.setItem("access_token", "mi-token");
    expect(getToken()).toBe("mi-token");
  });
});

describe("getTokenPayload", () => {
  it("retorna null si no hay token", () => {
    expect(getTokenPayload()).toBeNull();
  });

  it("decodifica el payload del token", () => {
    const payload = { sub: 1, role: "Gestor", exp: 9999999999 };
    const b64 = btoa(JSON.stringify(payload));
    localStorage.setItem("access_token", `header.${b64}.signature`);
    expect(getTokenPayload()).toEqual(payload);
  });

  it("retorna null si el token es invalido", () => {
    localStorage.setItem("access_token", "not-a-valid-token");
    expect(getTokenPayload()).toBeNull();
  });
});

describe("isAuthenticated", () => {
  it("retorna false si no hay token", () => {
    expect(isAuthenticated()).toBe(false);
  });

  it("retorna false si el token no tiene payload", () => {
    localStorage.setItem("access_token", "a.b.c");
    expect(isAuthenticated()).toBe(false);
  });

  it("retorna false si expiro", () => {
    const payload = { exp: 0 };
    const b64 = btoa(JSON.stringify(payload));
    localStorage.setItem("access_token", `header.${b64}.sig`);
    expect(isAuthenticated()).toBe(false);
  });

  it("retorna true si es valido y no expiro", () => {
    const future = Math.floor(Date.now() / 1000) + 3600;
    const payload = { exp: future };
    const b64 = btoa(JSON.stringify(payload));
    localStorage.setItem("access_token", `header.${b64}.sig`);
    expect(isAuthenticated()).toBe(true);
  });
});

describe("forgotPassword", () => {
  it("hace fetch a /auth/forgot-password", async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ message: "ok" }),
    });
    const result = await forgotPassword("a@a.com");
    expect(mockFetch).toHaveBeenCalledWith("http://localhost:3000/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "a@a.com" }),
    });
    expect(result).toEqual({ message: "ok" });
  });

  it("lanza error si falla", async () => {
    mockFetch.mockResolvedValue({ ok: false });
    await expect(forgotPassword("a@a.com")).rejects.toThrow("Error al solicitar restablecimiento");
  });
});

describe("resetPassword", () => {
  it("hace fetch a /auth/reset-password", async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ message: "ok" }),
    });
    const result = await resetPassword("a@a.com", "newpass");
    expect(mockFetch).toHaveBeenCalledWith("http://localhost:3000/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "a@a.com", newPassword: "newpass" }),
    });
    expect(result).toEqual({ message: "ok" });
  });

  it("lanza error si falla", async () => {
    mockFetch.mockResolvedValue({ ok: false });
    await expect(resetPassword("a@a.com", "x")).rejects.toThrow("Error al restablecer la contraseña");
  });
});
