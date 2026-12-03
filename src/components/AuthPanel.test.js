import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut
} from "firebase/auth";
import AuthPanel from "./AuthPanel";

jest.mock("../firebase/config", () => ({
  auth: {}
}));

jest.mock("firebase/auth", () => ({
  createUserWithEmailAndPassword: jest.fn(),
  signInWithEmailAndPassword: jest.fn(),
  signOut: jest.fn()
}));

beforeEach(() => {
  createUserWithEmailAndPassword.mockResolvedValue({});
  signInWithEmailAndPassword.mockResolvedValue({});
  signOut.mockResolvedValue(undefined);
});

function completarFormulario() {
  fireEvent.change(screen.getByLabelText(/Correo electrónico/i), {
    target: { value: "alumno@ejemplo.com" }
  });
  fireEvent.change(screen.getByLabelText(/Contraseña/i), {
    target: { value: "secret123" }
  });
}

test("inicia sesión con el correo y la contraseña introducidos", async () => {
  render(<AuthPanel usuario={null} />);
  completarFormulario();
  fireEvent.click(screen.getByRole("button", { name: /Ingresar/i }));

  await waitFor(() =>
    expect(signInWithEmailAndPassword).toHaveBeenCalledWith(
      expect.anything(),
      "alumno@ejemplo.com",
      "secret123"
    )
  );
});

test("registra al usuario después de cambiar a modo registro", async () => {
  render(<AuthPanel usuario={null} />);
  fireEvent.click(screen.getByRole("button", { name: /¿No tienes cuenta\? Regístrate/i }));
  completarFormulario();
  fireEvent.click(screen.getByRole("button", { name: /^Registrarse$/i }));

  await waitFor(() => expect(createUserWithEmailAndPassword).toHaveBeenCalled());
  expect(signInWithEmailAndPassword).not.toHaveBeenCalled();
});

test("muestra un aviso cuando falla la autenticación", async () => {
  signInWithEmailAndPassword.mockRejectedValue(new Error("wrong-password"));
  render(<AuthPanel usuario={null} />);
  completarFormulario();
  fireEvent.click(screen.getByRole("button", { name: /Ingresar/i }));

  expect(await screen.findByRole("alert")).toHaveTextContent(
    /No se pudo completar la autenticación/i
  );
});

test("cierra la sesión al pulsar el botón", async () => {
  render(<AuthPanel usuario={{ email: "alumno@ejemplo.com" }} />);
  fireEvent.click(screen.getByRole("button", { name: /Cerrar sesión/i }));

  await waitFor(() => expect(signOut).toHaveBeenCalled());
});
