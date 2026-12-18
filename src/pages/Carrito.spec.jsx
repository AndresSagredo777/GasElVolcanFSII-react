import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import Carrito from './Carrito';

const productosMock = [
  { id: 1, nombre: 'Cilindro GLP 11 kg', precio: 11000, stock: 10, imagen: 'assets/cilindro11kg.png' },
];

const carritoMock = [
  { id: 1, nombre: 'Cilindro GLP 11 kg', precio: 11000, cantidad: 2, stock: 10, imagen: 'assets/cilindro11kg.png' },
];

function renderCarrito(props = {}) {
  return render(
    <MemoryRouter initialEntries={['/carrito']}>
      <Routes>
        <Route
          path="/carrito"
          element={
            <Carrito
              carrito={carritoMock}
              productos={productosMock}
              cambiarCantidad={vi.fn()}
              eliminarDelCarrito={vi.fn()}
              vaciarCarrito={vi.fn()}
              {...props}
            />
          }
        />
        <Route path="/pago-exitoso" element={<div>Pantalla Pago Exitoso</div>} />
        <Route path="/pago-error" element={<div>Pantalla Pago Error</div>} />
      </Routes>
    </MemoryRouter>
  );
}

describe('Carrito', () => {
  it('muestra aviso cuando el carrito está vacío', () => {
    renderCarrito({ carrito: [] });
    expect(screen.getByText('Tu Carrito está vacío')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver Catálogo' })).toHaveAttribute('href', '/productos');
  });

  it('calcula totales y ejecuta el mock al eliminar un producto', () => {
    const eliminarDelCarrito = vi.fn();
    renderCarrito({ eliminarDelCarrito });

    expect(screen.getByText('Cilindro GLP 11 kg')).toBeInTheDocument();
    expect(screen.getAllByText('$22.000').length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: '✕' }));
    expect(eliminarDelCarrito).toHaveBeenCalledWith(1);
  });

  it('valida campos obligatorios en el modal de despacho', () => {
    renderCarrito({ usuarioActual: { nombre: '', direccion: '', telefono: '' } });
    fireEvent.click(screen.getByRole('button', { name: 'Ir a Pagar' }));
    fireEvent.click(screen.getByRole('button', { name: /Confirmar pedido/i }));

    expect(screen.getByText('Ingresa un nombre completo válido.')).toBeInTheDocument();
    expect(screen.getByText('Ingresa una dirección con número.')).toBeInTheDocument();
    expect(screen.getByText('Teléfono inválido (ej: 912345678).')).toBeInTheDocument();
  });

  it('autocompleta datos de sesión y registra pedido y pago al confirmar compra', async () => {
    const vaciarCarrito = vi.fn();
    const crearPedido = vi.fn(() => ({
      pedido: { id: 15, estado: 'RECIBIDO', total: 22000, pagado: false },
      pago: { id: 8, estado: 'PENDIENTE', metodoPago: 'EFECTIVO' },
    }));

    renderCarrito({
      usuarioActual: {
        nombre: 'Carlos Pérez',
        direccion: 'Av. Concha y Toro 450',
        telefono: '987654321',
      },
      vaciarCarrito,
      crearPedido,
    });

    fireEvent.click(screen.getByRole('button', { name: 'Ir a Pagar' }));

    expect(screen.getByPlaceholderText('Ej: Juan Pérez')).toHaveValue('Carlos Pérez');
    expect(screen.getByPlaceholderText('Ej: Av. Concha y Toro 1234')).toHaveValue('Av. Concha y Toro 450');

    fireEvent.click(screen.getByRole('button', { name: /Confirmar pedido/i }));

    expect(await screen.findByText('Pantalla Pago Exitoso')).toBeInTheDocument();
    expect(crearPedido).toHaveBeenCalledOnce();
    expect(crearPedido).toHaveBeenCalledWith(
      expect.objectContaining({
        nombreDestinatario: 'Carlos Pérez',
        telefono: '987654321',
        productos: [{ productoId: 1, cantidad: 2 }],
      }),
      'EFECTIVO',
    );
    expect(vaciarCarrito).toHaveBeenCalledOnce();
  });

  it('muestra la pantalla de error cuando el pago falla después de crear el pedido', async () => {
    const vaciarCarrito = vi.fn();
    const crearPedido = vi.fn(() => {
      const error = new Error('Servicio de pagos no disponible');
      error.pedido = { id: 15 };
      throw error;
    });

    renderCarrito({
      usuarioActual: {
        nombre: 'Carlos Pérez',
        direccion: 'Av. Concha y Toro 450',
        telefono: '987654321',
      },
      vaciarCarrito,
      crearPedido,
    });

    fireEvent.click(screen.getByRole('button', { name: 'Ir a Pagar' }));
    fireEvent.click(screen.getByRole('button', { name: /Confirmar pedido/i }));

    expect(await screen.findByText('Pantalla Pago Error')).toBeInTheDocument();
    expect(vaciarCarrito).toHaveBeenCalledOnce();
  });
});
