import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../services/pagoApi', () => ({
  listarTodosPagosAPI: vi.fn(),
  confirmarPagoAPI: vi.fn(),
  reembolsarPagoAPI: vi.fn(),
}));

import {
  confirmarPagoAPI,
  listarTodosPagosAPI,
  reembolsarPagoAPI,
} from '../../services/pagoApi';
import AdminPagos from './AdminPagos';

const pagoPendiente = {
  id: 1,
  pedidoId: 10,
  correoCliente: 'ana@correo.cl',
  monto: 13000,
  metodoPago: 'EFECTIVO',
  estado: 'PENDIENTE',
  referencia: 'PAG-1',
  creadoEn: '2026-12-17T10:00:00',
};

const pagoAprobado = {
  ...pagoPendiente,
  id: 2,
  pedidoId: 11,
  estado: 'APROBADO',
  referencia: 'PAG-2',
};

const admin = { nombre: 'Admin', email: 'admin@gaselvolcan.cl', rol: 'admin' };
const vendedor = { nombre: 'Vendedor', email: 'vendedor@gaselvolcan.cl', rol: 'vendedor' };

describe('AdminPagos', () => {
  beforeEach(() => {
    listarTodosPagosAPI.mockReset();
    confirmarPagoAPI.mockReset();
    reembolsarPagoAPI.mockReset();
    vi.restoreAllMocks();
  });

  it('muestra los pagos con las acciones del administrador', async () => {
    listarTodosPagosAPI.mockResolvedValue([pagoPendiente, pagoAprobado]);

    render(<AdminPagos usuarioActual={admin} />);

    expect(await screen.findByText('#1')).toBeInTheDocument();
    expect(screen.getByText('Pagos Registrados (2)')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Confirmar' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reembolsar' })).toBeInTheDocument();
  });

  it('confirma un pago pendiente y notifica al padre', async () => {
    const onPagoActualizado = vi.fn();
    listarTodosPagosAPI.mockResolvedValue([pagoPendiente]);
    confirmarPagoAPI.mockResolvedValue({ ...pagoPendiente, estado: 'APROBADO' });

    render(<AdminPagos usuarioActual={admin} onPagoActualizado={onPagoActualizado} />);

    fireEvent.click(await screen.findByRole('button', { name: 'Confirmar' }));

    await waitFor(() => expect(confirmarPagoAPI).toHaveBeenCalledWith(1));
    await waitFor(() => expect(onPagoActualizado).toHaveBeenCalledOnce());
    expect(screen.getByText('APROBADO')).toBeInTheDocument();
  });

  it('reembolsa un pago aprobado después de confirmar', async () => {
    const onPagoActualizado = vi.fn();
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);
    listarTodosPagosAPI.mockResolvedValue([pagoAprobado]);
    reembolsarPagoAPI.mockResolvedValue({ ...pagoAprobado, estado: 'REEMBOLSADO' });

    render(<AdminPagos usuarioActual={admin} onPagoActualizado={onPagoActualizado} />);

    fireEvent.click(await screen.findByRole('button', { name: 'Reembolsar' }));

    await waitFor(() => expect(reembolsarPagoAPI).toHaveBeenCalledWith(2));
    await waitFor(() => expect(onPagoActualizado).toHaveBeenCalledOnce());
    expect(confirmSpy).toHaveBeenCalled();
    expect(screen.getByText('REEMBOLSADO')).toBeInTheDocument();
  });

  it('no reembolsa si se cancela la confirmación', async () => {
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);
    listarTodosPagosAPI.mockResolvedValue([pagoAprobado]);

    render(<AdminPagos usuarioActual={admin} />);

    fireEvent.click(await screen.findByRole('button', { name: 'Reembolsar' }));

    expect(confirmSpy).toHaveBeenCalled();
    expect(reembolsarPagoAPI).not.toHaveBeenCalled();
  });

  it('oculta el reembolso para vendedores', async () => {
    listarTodosPagosAPI.mockResolvedValue([pagoPendiente, pagoAprobado]);

    render(<AdminPagos usuarioActual={vendedor} />);

    await screen.findByText('#1');
    expect(screen.getByRole('button', { name: 'Confirmar' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Reembolsar' })).not.toBeInTheDocument();
  });

  it('muestra el estado vacío', async () => {
    listarTodosPagosAPI.mockResolvedValue([]);

    render(<AdminPagos usuarioActual={admin} />);

    expect(await screen.findByText('Aún no hay pagos registrados.')).toBeInTheDocument();
  });

  it('muestra el error de carga y permite recargar', async () => {
    listarTodosPagosAPI
      .mockRejectedValueOnce(new Error('Fallo de carga'))
      .mockResolvedValueOnce([pagoPendiente]);

    render(<AdminPagos usuarioActual={admin} />);

    expect(await screen.findByText('Fallo de carga')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Recargar' }));
    expect(await screen.findByText('#1')).toBeInTheDocument();
    expect(listarTodosPagosAPI).toHaveBeenCalledTimes(2);
  });

  it('muestra el error al recargar', async () => {
    listarTodosPagosAPI
      .mockResolvedValueOnce([pagoPendiente])
      .mockRejectedValueOnce(new Error('Fallo de recarga'));

    render(<AdminPagos usuarioActual={admin} />);

    await screen.findByText('#1');
    fireEvent.click(screen.getByRole('button', { name: 'Recargar' }));
    expect(await screen.findByText('Fallo de recarga')).toBeInTheDocument();
  });

  it('muestra errores al confirmar y reembolsar', async () => {
    listarTodosPagosAPI.mockResolvedValueOnce([pagoPendiente]);
    confirmarPagoAPI.mockRejectedValueOnce(new Error('No se pudo confirmar'));

    const { unmount } = render(<AdminPagos usuarioActual={admin} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Confirmar' }));
    expect(await screen.findByText('No se pudo confirmar')).toBeInTheDocument();
    unmount();

    vi.spyOn(window, 'confirm').mockReturnValue(true);
    listarTodosPagosAPI.mockResolvedValueOnce([pagoAprobado]);
    reembolsarPagoAPI.mockRejectedValueOnce(new Error('No se pudo reembolsar'));

    render(<AdminPagos usuarioActual={admin} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Reembolsar' }));
    expect(await screen.findByText('No se pudo reembolsar')).toBeInTheDocument();
  });
});
