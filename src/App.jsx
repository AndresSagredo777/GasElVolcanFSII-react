import { useState, useEffect } from 'react';
import './App.css';
import { iniciarSesionAPI, registrarUsuarioAPI } from './services/authApi';
import { listarProductosAPI } from './services/catalogoApi';
import {
  actualizarEstadoPedidoAPI,
  crearPedidoAPI,
  listarMisPedidosAPI,
  listarTodosPedidosAPI,
} from './services/pedidoApi';
import { crearPagoAPI } from './services/pagoApi';
import { actualizarPerfilAPI, listarUsuariosAPI } from './services/usuariosApi';
import { Navigate, Route, Routes } from 'react-router-dom';
import Navegacion from './components/Navegacion';
import Footer from './components/Footer';
import PagPrincipal from './pages/PagPrincipal';
import Nosotros from './pages/Nosotros';
import Cobertura from './pages/Cobertura';
import Cartelera from './pages/CarteleraProductos';
import DetalleProducto from './pages/DetalleProducto';
import Ofertas from './pages/Ofertas';
import Contacto from './pages/Contacto';
import Blog from './pages/Blog';
import DetalleBlog from './pages/DetalleBlog';
import Carrito from './pages/Carrito';
import PagoExitoso from './pages/PagoExitoso';
import PagoError from './pages/PagoError';
import AdminDashboard from './pages/AdminDashboard';
import Login from './pages/Login';
import Perfil from './pages/Perfil';
import NotFound404 from './pages/NotFound404';
import { claves, leerDatos, guardarDatos, eliminarDatos } from './utils/persistencia';
import { obtenerStock } from './utils/funcionesProductos';
import {
  agregarProducto,
  actualizarCantidad,
  calcularCantidadTotal,
  eliminarProducto,
  validarAgregar,
} from './utils/carrito';
import { normalizarUsuario, obtenerRolUsuario } from './utils/usuarios';

function App() {
  const [productos, setProductos] = useState([]);
  const [cargandoProductos, setCargandoProductos] = useState(true);
  const [errorProductos, setErrorProductos] = useState('');
  const [carrito, setCarrito] = useState(() => leerDatos(claves.carrito, []));
  const [ordenes, setOrdenes] = useState([]);
  const [errorPedidos, setErrorPedidos] = useState('');
  const [usuarios, setUsuarios] = useState([]);
  const [errorUsuarios, setErrorUsuarios] = useState('');
  const [usuarioActual, setUsuarioActual] = useState(() => {
    if (!sessionStorage.getItem('token')) return null;
    const guardado = leerDatos(claves.usuarioActual, null);
    return guardado ? normalizarUsuario(guardado) : null;
  });
  const rolActual = obtenerRolUsuario(usuarioActual);

  useEffect(() => {
    let activo = true;
    listarProductosAPI()
      .then((datos) => {
        if (!activo) return;
        setProductos(datos);
        setCarrito((actual) => actual.flatMap((item) => {
          const producto = datos.find((p) => p.id === item.id);
          if (!producto || producto.stock < 1) return [];
          return [{ ...producto, cantidad: Math.min(item.cantidad, producto.stock) }];
        }));
        setErrorProductos('');
      })
      .catch((error) => {
        if (activo) setErrorProductos(error.message);
      })
      .finally(() => {
        if (activo) setCargandoProductos(false);
      });
    return () => { activo = false; };
  }, []);

  useEffect(() => {
    if (!usuarioActual || !sessionStorage.getItem('token')) {
      return undefined;
    }

    let activo = true;
    const puedeGestionar = rolActual === 'admin' || rolActual === 'vendedor';
    const consulta = puedeGestionar
      ? listarTodosPedidosAPI()
      : listarMisPedidosAPI();
    consulta
      .then((datos) => {
        if (activo) {
          setOrdenes(datos || []);
          setErrorPedidos('');
        }
      })
      .catch((error) => {
        if (activo) setErrorPedidos(error.message);
      });
    return () => { activo = false; };
  }, [usuarioActual, rolActual]);

  useEffect(() => {
    if (!usuarioActual || !sessionStorage.getItem('token') || rolActual !== 'admin') {
      return undefined;
    }

    let activo = true;
    listarUsuariosAPI()
      .then((datos) => {
        if (activo) {
          setUsuarios(datos || []);
          setErrorUsuarios('');
        }
      })
      .catch((error) => {
        if (activo) setErrorUsuarios(error.message);
      });
    return () => { activo = false; };
  }, [usuarioActual, rolActual]);

  useEffect(() => {
    guardarDatos(claves.carrito, carrito);
  }, [carrito]);

  useEffect(() => {
    if (usuarioActual) {
      const usuarioSeguro = { ...usuarioActual };
      delete usuarioSeguro.password;
      guardarDatos(claves.usuarioActual, usuarioSeguro);
    } else {
      eliminarDatos(claves.usuarioActual);
    }
  }, [usuarioActual]);

  async function guardarSesion(datos) {
    sessionStorage.setItem('token', datos.token);
    const usuario = normalizarUsuario({
      nombre: datos.nombre,
      email: datos.correo,
      telefono: datos.telefono,
      direccion: datos.direccion,
      rol: datos.rol,
    });
    setUsuarioActual(usuario);
    return { exito: true };
  }

  async function registrarUsuario(nuevoUsuario) {
    try {
      const datos = await registrarUsuarioAPI(nuevoUsuario);
      return await guardarSesion(datos);
    } catch (error) {
      return { exito: false, mensaje: error.message };
    }
  }

  async function iniciarSesion(email, password) {
    try {
      const datos = await iniciarSesionAPI(email, password);
      return await guardarSesion(datos);
    } catch (error) {
      return { exito: false, mensaje: error.message };
    }
  }

  function cerrarSesion() {
    sessionStorage.removeItem('token');
    setUsuarioActual(null);
    setOrdenes([]);
    setErrorPedidos('');
    setUsuarios([]);
    setErrorUsuarios('');
  }

  async function recargarPedidos() {
    if (!usuarioActual || !sessionStorage.getItem('token')) return;
    const puedeGestionar = rolActual === 'admin' || rolActual === 'vendedor';
    const datos = await (puedeGestionar ? listarTodosPedidosAPI() : listarMisPedidosAPI());
    setOrdenes(datos || []);
    setErrorPedidos('');
  }

  async function procesarPedido(datosPedido, metodoPago = 'EFECTIVO') {
    const pedido = await crearPedidoAPI(datosPedido);
    let pago;

    try {
      pago = await crearPagoAPI(pedido.id, metodoPago);
    } catch (error) {
      try {
        await recargarPedidos();
      } catch {
        setOrdenes((actuales) => [pedido, ...actuales.filter((item) => item.id !== pedido.id)]);
      }
      error.pedido = pedido;
      throw error;
    }

    const pedidoActualizado = pago?.estado === 'APROBADO'
      ? {
          ...pedido,
          pagado: true,
          pagadoEn: new Date().toISOString(),
          referenciaPago: pago.referencia,
        }
      : pedido;

    try {
      await recargarPedidos();
    } catch {
      setOrdenes((actuales) => [pedidoActualizado, ...actuales.filter((item) => item.id !== pedido.id)]);
    }

    try {
      const datos = await listarProductosAPI();
      setProductos(datos || []);
      setErrorProductos('');
    } catch (error) {
      setErrorProductos(error.message);
    }

    return { pedido: pedidoActualizado, pago };
  }

  async function actualizarPerfilPropio(datos) {
    try {
      const actualizado = await actualizarPerfilAPI(datos);
      setUsuarioActual((actual) => normalizarUsuario({ ...actual, ...actualizado }));
      return { exito: true };
    } catch (error) {
      return { exito: false, mensaje: error.message };
    }
  }

  async function cambiarEstadoPedido(id, estado) {
    const actualizado = await actualizarEstadoPedidoAPI(id, estado);
    setOrdenes((actuales) => actuales.map((item) => (
      item.id === actualizado.id ? actualizado : item
    )));
    if (estado === 'CANCELADO') {
      try {
        const datos = await listarProductosAPI();
        setProductos(datos || []);
        setErrorProductos('');
      } catch (error) {
        setErrorProductos(error.message);
      }
    }
    return actualizado;
  }

  function agregarAlCarrito(producto) {
    const resultado = validarAgregar(producto, productos, carrito);
    if (!resultado.valido) {
      alert(resultado.mensaje);
      return;
    }
    setCarrito((actual) => agregarProducto(actual, producto));
  }

  function cambiarCantidad(id, nuevaCantidad) {
    const stock = obtenerStock(productos, id);
    setCarrito((actual) => actualizarCantidad(actual, id, nuevaCantidad, stock));
  }

  function eliminarDelCarrito(id) {
    setCarrito((actual) => eliminarProducto(actual, id));
  }

  function vaciarCarrito() {
    setCarrito([]);
  }

  return (
    <>
      <Navegacion
        cantidadTotal={calcularCantidadTotal(carrito)}
        usuarioActual={usuarioActual}
        cerrarSesion={cerrarSesion}
      />

      {cargandoProductos && <p role="status" style={{ textAlign: 'center' }}>Cargando catálogo...</p>}
      {errorProductos && <p role="alert" style={{ textAlign: 'center', color: '#b91c1c' }}>No se pudo cargar el catálogo: {errorProductos}</p>}
      <Routes>
        <Route path="/" element={<PagPrincipal productos={productos} agregarAlCarrito={agregarAlCarrito} />} />
        <Route path="/productos" element={<Cartelera productos={productos} agregarAlCarrito={agregarAlCarrito} />} />
        <Route path="/ofertas" element={<Ofertas productos={productos} agregarAlCarrito={agregarAlCarrito} />} />
        <Route path="/producto/:id" element={<DetalleProducto productos={productos} agregarAlCarrito={agregarAlCarrito} />} />
        <Route path="/nosotros" element={<Nosotros />} />
        <Route path="/cobertura" element={<Cobertura />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:id" element={<DetalleBlog />} />
        <Route path="/contacto" element={<Contacto />} />
        <Route
          path="/login"
          element={
            <Login
              iniciarSesion={iniciarSesion}
              registrarUsuario={registrarUsuario}
              usuarioActual={usuarioActual}
            />
          }
        />
        <Route
          path="/perfil"
          element={
            <Perfil
              usuarioActual={usuarioActual}
              ordenes={ordenes}
              errorPedidos={errorPedidos}
              cerrarSesion={cerrarSesion}
              actualizarPerfil={actualizarPerfilPropio}
            />
          }
        />
        <Route
          path="/carrito"
          element={
            <Carrito
              carrito={carrito}
              productos={productos}
              cambiarCantidad={cambiarCantidad}
              eliminarDelCarrito={eliminarDelCarrito}
              vaciarCarrito={vaciarCarrito}
              usuarioActual={usuarioActual}
              crearPedido={procesarPedido}
            />
          }
        />
        <Route path="/pago-exitoso" element={<PagoExitoso />} />
        <Route path="/pago-error" element={<PagoError />} />
        <Route
          path="/admin"
          element={
            usuarioActual && (rolActual === 'admin' || rolActual === 'vendedor') ? (
              <AdminDashboard
                productos={productos}
                setProductos={setProductos}
                usuarios={usuarios}
                setUsuarios={setUsuarios}
                errorUsuarios={errorUsuarios}
                ordenes={ordenes}
                usuarioActual={usuarioActual}
                onCambiarEstadoPedido={cambiarEstadoPedido}
                onRecargarPedidos={recargarPedidos}
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route path="*" element={<NotFound404 />} />
      </Routes>

      <Footer />
    </>
  );
}

export default App;
