import { render, screen } from "@testing-library/react";
import { onAuthStateChanged } from "firebase/auth";
import App from "./App";

jest.mock("./firebase/config", () => ({
  auth: {},
  db: {},
  storage: {}
}));

jest.mock("firebase/auth", () => ({
  ...jest.requireActual("firebase/auth"),
  onAuthStateChanged: jest.fn(),
  signOut: jest.fn(),
  createUserWithEmailAndPassword: jest.fn(),
  signInWithEmailAndPassword: jest.fn()
}));

const usuarioFalso = { email: "alumno@ejemplo.com" };

function simularSesion(usuario) {
  // react-scripts activa resetMocks: true, así que la implementación se asigna aquí.
  onAuthStateChanged.mockImplementation((auth, callback) => {
    callback(usuario);
    return jest.fn();
  });
}

beforeEach(() => {
  simularSesion(null);
});

test("muestra el formulario de acceso cuando no hay sesión", () => {
  render(<App />);
  expect(
    screen.getByText(/Iniciar sesión \(Firebase Auth\)/i)
  ).toBeInTheDocument();
  expect(screen.getByLabelText(/Correo electrónico/i)).toBeInTheDocument();
  expect(screen.getByLabelText(/Contraseña/i)).toBeInTheDocument();
  expect(
    screen.queryByText(/Formulario y Firebase Storage/i)
  ).not.toBeInTheDocument();
});

test("muestra la sesión activa y el formulario de Storage con usuario", () => {
  simularSesion(usuarioFalso);
  render(<App />);

  expect(screen.getByText(/Sesión activa/i)).toBeInTheDocument();
  expect(screen.getByText(usuarioFalso.email)).toBeInTheDocument();
  expect(
    screen.getByText(/Formulario y Firebase Storage/i)
  ).toBeInTheDocument();
  expect(
    screen.queryByText(/Iniciar sesión \(Firebase Auth\)/i)
  ).not.toBeInTheDocument();
});
