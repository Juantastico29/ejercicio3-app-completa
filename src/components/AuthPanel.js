import React, { Component } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut
} from "firebase/auth";
import { auth } from "../firebase/config";

class AuthPanel extends Component {
  constructor(props) {
    super(props);
    this.state = {
      email: "",
      password: "",
      modoRegistro: false,
      errorAuth: "",
      cargando: false
    };
  }

  handleChange = (e) => {
    const { name, value } = e.target;
    this.setState({ [name]: value, errorAuth: "" });
  };

  handleSubmit = async (e) => {
    e.preventDefault();
    const { email, password, modoRegistro } = this.state;

    this.setState({ cargando: true, errorAuth: "" });

    try {
      if (modoRegistro) {
        await createUserWithEmailAndPassword(auth, email.trim(), password);
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
      this.setState({ email: "", password: "", cargando: false });
    } catch (error) {
      this.setState({
        cargando: false,
        errorAuth:
          "No se pudo completar la autenticación. Verifica el correo y que la contraseña tenga al menos 6 caracteres."
      });
    }
  };

  handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
      this.setState({ errorAuth: "No se pudo cerrar la sesión." });
    }
  };

  render() {
    const { email, password, modoRegistro, errorAuth, cargando } = this.state;
    const { usuario } = this.props;

    if (usuario) {
      return (
        <div className="card shadow-sm mb-4 border-success">
          <div className="card-body d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
            <div>
              <span className="badge bg-success mb-1">Sesión activa</span>
              <h5 className="card-title mb-0">{usuario.email}</h5>
            </div>
            <button
              type="button"
              className="btn btn-outline-danger btn-sm"
              onClick={this.handleLogout}
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h4 className="card-title mb-3">
            {modoRegistro
              ? "Crear cuenta (Firebase Auth)"
              : "Iniciar sesión (Firebase Auth)"}
          </h4>

          {errorAuth && (
            <div className="alert alert-danger" role="alert">
              {errorAuth}
            </div>
          )}

          <form onSubmit={this.handleSubmit}>
            <div className="mb-3">
              <label htmlFor="authEmail" className="form-label">
                Correo electrónico
              </label>
              <input
                id="authEmail"
                type="email"
                name="email"
                className="form-control"
                value={email}
                onChange={this.handleChange}
                placeholder="usuario@ejemplo.com"
                required
              />
            </div>

            <div className="mb-3">
              <label htmlFor="authPassword" className="form-label">
                Contraseña
              </label>
              <input
                id="authPassword"
                type="password"
                name="password"
                className="form-control"
                value={password}
                onChange={this.handleChange}
                placeholder="Mínimo 6 caracteres"
                required
              />
            </div>

            <div className="d-flex flex-wrap gap-2">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={cargando}
              >
                {cargando
                  ? "Procesando..."
                  : modoRegistro
                  ? "Registrarse"
                  : "Ingresar"}
              </button>
              <button
                type="button"
                className="btn btn-link"
                onClick={() =>
                  this.setState((prev) => ({
                    modoRegistro: !prev.modoRegistro,
                    errorAuth: ""
                  }))
                }
              >
                {modoRegistro
                  ? "¿Ya tienes cuenta? Inicia sesión"
                  : "¿No tienes cuenta? Regístrate"}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }
}

export default AuthPanel;