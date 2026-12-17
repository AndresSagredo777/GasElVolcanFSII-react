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
              crearPedido={vi.fn(async () => ({ numero: '#20269999' }))}
              {...props}
            />
          }
        />
        <Route path="/pago-exitoso" element={<div>Pantalla Pago Exitoso</div>} />
        <Route path="/login" element={<div>Pantalla Login</div>} />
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

  it('autocompleta datos de sesión y registra la orden al confirmar compra', async () => {
    const vaciarCarrito = vi.fn();
    const crearPedido = vi.fn(async () => ({ numero: '#20269999' }));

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

    await waitFor(() => {
      expect(crearPedido).toHaveBeenCalledOnce();
      expect(vaciarCarrito).toHaveBeenCalledOnce();
      expect(screen.getByText('Pantalla Pago Exitoso')).toBeInTheDocument();
    });
  });

  it('redirige a login si intenta confirmar pedido sin sesión activa', () => {
    renderCarrito({ usuarioActual: null });
    fireEvent.click(screen.getByRole('button', { name: 'Ir a Pagar' }));
    fireEvent.click(screen.getByRole('button', { name: /Confirmar pedido/i }));
    expect(screen.getByText('Pantalla Login')).toBeInTheDocument();
  });

  it('permite cambiar cantidad, cancelar modal y mostrar error si crearPedido falla', async () => {
    const cambiarCantidad = vi.fn();
    const crearPedido = vi.fn(async () => {
      throw new Error('Sin stock suficiente');
    });

    renderCarrito({
      usuarioActual: { nombre: 'Ana', direccion: 'Av. Central 123', telefono: '912345678' },
      cambiarCantidad,
      crearPedido,
    });

    const inputCant = screen.getByRole('spinbutton');
    fireEvent.change(inputCant, { target: { value: '3' } });
    expect(cambiarCantidad).toHaveBeenCalledWith(1, '3');

    fireEvent.click(screen.getByRole('button', { name: 'Ir a Pagar' }));
    fireEvent.click(screen.getByRole('button', { name: /Confirmar pedido/i }));
    expect(await screen.findByText('Sin stock suficiente')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByText('Confirmación de Despacho')).not.toBeInTheDocument();
  });
});