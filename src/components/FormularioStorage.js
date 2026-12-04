import React, { Component } from "react";
import SimpleReactValidator from "simple-react-validator";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { storage, db } from "../firebase/config";

class FormularioStorage extends Component {
  constructor(props) {
    super(props);

    this.state = {
      titulo: "",
      descripcion: "",
      archivo: null,
      esImagen: false,
      urlDescarga: "",
      subiendo: false,
      mensajeExito: "",
      mensajeError: ""
    };

    this.fileInput = React.createRef();

    this.validator = new SimpleReactValidator({
      autoForceUpdate: this,
      messages: {
        required: "Este campo es obligatorio.",
        min: "Debe tener al menos :min caracteres."
      }
    });
  }

  handleChange = (e) => {
    const { name, value } = e.target;
    this.setState({ [name]: value, mensajeExito: "", mensajeError: "" });
  };

  handleFileChange = (e) => {
    const archivo = e.target.files[0] || null;

    if (archivo && archivo.size > 5 * 1024 * 1024) {
      e.target.value = "";
      this.setState({
        archivo: null,
        esImagen: false,
        mensajeExito: "",
        mensajeError: "El archivo no puede superar los 5 MB."
      });
      return;
    }

    this.setState({
      archivo,
      esImagen: archivo ? archivo.type.startsWith("image/") : false,
      mensajeExito: "",
      mensajeError: ""
    });
  };

  handleSubmit = async (e) => {
    e.preventDefault();

    if (!this.validator.allValid()) {
      this.validator.showMessages();
      this.forceUpdate();
      return;
    }

    if (!this.state.archivo) {
      this.setState({
        mensajeError:
          "Debes seleccionar un archivo o imagen para subir a Firebase Storage."
      });
      return;
    }

    this.setState({
      subiendo: true,
      mensajeError: "",
      mensajeExito: "",
      urlDescarga: ""
    });

    try {
      const rutaArchivo = `uploads/${Date.now()}_${this.state.archivo.name}`;
      const archivoRef = ref(storage, rutaArchivo);

      // Subida del archivo binario a Firebase Storage
      await uploadBytes(archivoRef, this.state.archivo);
      const url = await getDownloadURL(archivoRef);

      // Guardado de metadatos y URL en Firestore
      await addDoc(collection(db, "publicaciones_storage"), {
        titulo: this.state.titulo.trim(),
        descripcion: this.state.descripcion.trim(),
        imagenUrl: url,
        usuarioEmail: this.props.usuario
          ? this.props.usuario.email
          : "invitado",
        creadoEn: serverTimestamp()
      });

      this.setState(
        {
          titulo: "",
          descripcion: "",
          archivo: null,
          // Conservamos esImagen para que la vista previa siga visible tras subir.
          urlDescarga: url,
          subiendo: false,
          mensajeExito:
            "Archivo subido a Firebase Storage y registro guardado correctamente."
        },
        () => {
          if (this.fileInput.current) this.fileInput.current.value = "";
          this.validator.hideMessages();
          this.forceUpdate();
        }
      );
    } catch (error) {
      console.error("Error al subir a Firebase Storage:", error);
      this.setState({
        subiendo: false,
        mensajeError:
          "Error al subir el archivo. Verifica que Firebase Storage esté activado y sus reglas permitan escritura."
      });
    }
  };

  render() {
    const {
      titulo,
      descripcion,
      urlDescarga,
      subiendo,
      mensajeExito,
      mensajeError
    } = this.state;

    return (
      <div className="card shadow-sm">
        <div className="card-body">
          <h4 className="card-title mb-3">Formulario y Firebase Storage</h4>

          {mensajeExito && (
            <div className="alert alert-success" role="alert">
              {mensajeExito}
            </div>
          )}

          {mensajeError && (
            <div className="alert alert-danger" role="alert">
              {mensajeError}
            </div>
          )}

          <form onSubmit={this.handleSubmit} noValidate>
            <div className="mb-3">
              <label htmlFor="titulo" className="form-label">
                Título del registro
              </label>
              <input
                id="titulo"
                type="text"
                name="titulo"
                className="form-control"
                value={titulo}
                onChange={this.handleChange}
                onBlur={() => this.validator.showMessageFor("titulo")}
                placeholder="Ej: Imagen de producto"
              />
              <div className="text-danger small mt-1">
                {this.validator.message("titulo", titulo, "required|min:3")}
              </div>
            </div>

            <div className="mb-3">
              <label htmlFor="descripcion" className="form-label">
                Descripción
              </label>
              <textarea
                id="descripcion"
                name="descripcion"
                rows="3"
                className="form-control"
                value={descripcion}
                onChange={this.handleChange}
                onBlur={() => this.validator.showMessageFor("descripcion")}
                placeholder="Escribe una descripción detallada..."
              />
              <div className="text-danger small mt-1">
                {this.validator.message(
                  "descripcion",
                  descripcion,
                  "required|min:8"
                )}
              </div>
            </div>

            <div className="mb-3">
              <label htmlFor="archivo" className="form-label">
                Seleccionar archivo o imagen
              </label>
              <input
                id="archivo"
                type="file"
                className="form-control"
                ref={this.fileInput}
                onChange={this.handleFileChange}
              />
            </div>

            <button
              type="submit"
              className="btn btn-success w-100"
              disabled={subiendo}
            >
              {subiendo
                ? "Subiendo a Firebase Storage..."
                : "Guardar y Subir Archivo"}
            </button>
          </form>

          {urlDescarga && (
            <div className="mt-4 p-3 border rounded bg-light">
              <p className="mb-2 fw-bold">
                Archivo almacenado en Firebase Storage:
              </p>
              {this.state.esImagen && (
                <img
                  src={urlDescarga}
                  alt="Vista previa Firebase Storage"
                  className="img-fluid rounded mb-2"
                  style={{ maxHeight: "220px" }}
                />
              )}
              <div className="small text-break">
                <a href={urlDescarga} target="_blank" rel="noreferrer">
                  {urlDescarga}
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }
}

export default FormularioStorage;