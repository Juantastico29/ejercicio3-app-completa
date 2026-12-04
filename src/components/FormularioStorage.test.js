import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import FormularioStorage from "./FormularioStorage";

jest.mock("../firebase/config", () => ({
  storage: {},
  db: {}
}));

jest.mock("firebase/storage", () => ({
  ref: jest.fn(() => ({})),
  uploadBytes: jest.fn(),
  getDownloadURL: jest.fn()
}));

jest.mock("firebase/firestore", () => ({
  collection: jest.fn(() => ({})),
  addDoc: jest.fn(),
  serverTimestamp: jest.fn(() => ({ timestamp: true }))
}));

const URL_DESCARGA = "https://storage.ejemplo.com/archivo.png";

beforeEach(() => {
  // react-scripts activa resetMocks: true, así que las implementaciones se asignan aquí.
  ref.mockReturnValue({});
  uploadBytes.mockResolvedValue({});
  getDownloadURL.mockResolvedValue(URL_DESCARGA);
  collection.mockReturnValue({});
  addDoc.mockResolvedValue({ id: "doc1" });
  serverTimestamp.mockReturnValue({ timestamp: true });
});

function completarCampos() {
  fireEvent.change(screen.getByLabelText(/Título del registro/i), {
    target: { value: "Imagen de producto" }
  });
  fireEvent.change(screen.getByLabelText(/Descripción/i), {
    target: { value: "Descripción detallada del producto" }
  });
}

function seleccionarArchivo(tamano = 1024) {
  const archivo = new File(["x"], "producto.png", { type: "image/png" });
  Object.defineProperty(archivo, "size", { value: tamano });
  fireEvent.change(document.getElementById("archivo"), {
    target: { files: [archivo] }
  });
}

function enviar() {
  fireEvent.click(
    screen.getByRole("button", { name: /Guardar y Subir Archivo/i })
  );
}

test("muestra errores de validación si los campos obligatorios están vacíos", async () => {
  render(<FormularioStorage usuario={{ email: "alumno@ejemplo.com" }} />);
  enviar();

  const errores = await screen.findAllByText(/Este campo es obligatorio/i);
  expect(errores.length).toBeGreaterThan(0);
  expect(uploadBytes).not.toHaveBeenCalled();
});

test("rechaza archivos mayores de 5 MB y limpia el selector", () => {
  render(<FormularioStorage usuario={{ email: "alumno@ejemplo.com" }} />);
  const input = document.getElementById("archivo");

  seleccionarArchivo(6 * 1024 * 1024);

  expect(
    screen.getByText(/El archivo no puede superar los 5 MB/i)
  ).toBeInTheDocument();
  expect(input.value).toBe("");
  expect(uploadBytes).not.toHaveBeenCalled();
});

test("sube el archivo y guarda los metadatos en Firestore", async () => {
  render(<FormularioStorage usuario={{ email: "alumno@ejemplo.com" }} />);
  completarCampos();
  seleccionarArchivo();
  enviar();

  await waitFor(() =>
    expect(addDoc).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        titulo: "Imagen de producto",
        descripcion: "Descripción detallada del producto",
        imagenUrl: URL_DESCARGA,
        usuarioEmail: "alumno@ejemplo.com"
      })
    )
  );
  expect(ref).toHaveBeenCalledWith(expect.anything(), expect.stringContaining("uploads/"));
  expect(uploadBytes).toHaveBeenCalled();
  expect(
    await screen.findByText(/Archivo subido a Firebase Storage/i)
  ).toBeInTheDocument();
  expect(document.getElementById("archivo").value).toBe("");
  expect(collection).toHaveBeenCalledWith(expect.anything(), "publicaciones_storage");
  expect(serverTimestamp).toHaveBeenCalled();
});

test("muestra la vista previa de la imagen después de subirla", async () => {
  render(<FormularioStorage usuario={{ email: "alumno@ejemplo.com" }} />);
  completarCampos();
  seleccionarArchivo();
  enviar();

  const vistaPrevia = await screen.findByRole("img", {
    name: /vista previa firebase storage/i
  });
  expect(vistaPrevia).toHaveAttribute("src", URL_DESCARGA);
});
