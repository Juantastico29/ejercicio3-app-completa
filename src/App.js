import React, { Component } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase/config";
import AuthPanel from "./components/AuthPanel";
import FormularioStorage from "./components/FormularioStorage";

class App extends Component {
  state = { usuario: null, cargando: true };

  componentDidMount() {
    this.unsubscribeAuth = onAuthStateChanged(auth, (usuario) => {
      this.setState({ usuario, cargando: false });
    });
  }

  componentWillUnmount() {
    if (this.unsubscribeAuth) this.unsubscribeAuth();
  }

  render() {
    const { usuario, cargando } = this.state;

    if (cargando) {
      return <div className="text-center py-5">Cargando aplicación...</div>;
    }

    return (
      <div className="bg-light min-vh-100 py-4">
        <div className="container" style={{ maxWidth: "780px" }}>
          <header className="text-center mb-4">
            <h1 className="h2 fw-bold">
              Examen Programación de Componentes - Ejercicio 3
            </h1>
            <p className="text-muted mb-0">
              Bootstrap, Firebase Authentication, Firebase Storage y desplegable APK
            </p>
          </header>

          <AuthPanel usuario={usuario} />
          {usuario && <FormularioStorage usuario={usuario} />}
        </div>
      </div>
    );
  }
}

export default App;
