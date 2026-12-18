import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../services/formularioApi', () => ({
  listarMensajesAPI: vi.fn(),
  marcarMensajeLeidoAPI: vi.fn(),
  eliminarMensajeAPI: vi.fn(),
}));

import {
  eliminarMensajeAPI,
  listarMensajesAPI,
  marcarMensajeLeidoAPI,
} from '../../services/formularioApi';
import AdminMensajes from './AdminMensajes';

const mensajeNuevo = {
  id: 1,
  nombre: 'Ana Soto',
  email: 'ana@correo.cl',
  asunto: 'Consulta',
  mensaje: 'Necesito información.',
  leido: false,
  creadoEn: '2026-12-17T10:00:00',
};

const mensajeLeido = {
  ...mensajeNuevo,
  id: 2,
  asunto: null,
  leido: true,
};

const admin = { nombre: 'Admin', email: 'admin@gaselvolcan.cl', rol: 'admin' };
const vendedor = { nombre: 'Vendedor', email: 'vendedor@gaselvolcan.cl', rol: 'vendedor' };

describe('AdminMensajes', () => {
  beforeEach(() => {
    listarMensajesAPI.mockReset();
    marcarMensajeLeidoAPI.mockReset();
    eliminarMensajeAPI.mockReset();
    vi.restoreAllMocks();
  });

  it('muestra los mensajes y sus acciones para administradores', async () => {
    listarMensajesAPI.mockResolvedValue([mensajeNuevo, mensajeLeido]);

    render(<AdminMensajes usuarioActual={admin} />);

    expect(await screen.findAllByText('Ana Soto')).toHaveLength(2);
    expect(screen.getByText('Mensajes de Contacto (2)')).toBeInTheDocument();
    expect(screen.getByText('Sin asunto')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Marcar leído' })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Eliminar' })).toHaveLength(2);
  });

  it('marca un mensaje como leído', async () => {
    listarMensajesAPI.mockResolvedValue([mensajeNuevo]);
    marcarMensajeLeidoAPI.mockResolvedValue({ ...mensajeNuevo, leido: true });

    render(<AdminMensajes usuarioActual={admin} />);

    fireEvent.click(await screen.findByRole('button', { name: 'Marcar leído' }));

    await waitFor(() => expect(marcarMensajeLeidoAPI).toHaveBeenCalledWith(1));
    expect(screen.getByText('Leído')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Marcar leído' })).not.toBeInTheDocument();
  });

  it('elimina un mensaje cuando se confirma', async () => {
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);
    listarMensajesAPI.mockResolvedValue([mensajeNuevo]);
    eliminarMensajeAPI.mockResolvedValue(undefined);

    render(<AdminMensajes usuarioActual={admin} />);

    fireEvent.click(await screen.findByRole('button', { name: 'Eliminar' }));

    await waitFor(() => expect(eliminarMensajeAPI).toHaveBeenCalledWith(1));
    expect(confirmSpy).toHaveBeenCalled();
    expect(screen.getByText('Aún no hay mensajes de contacto.')).toBeInTheDocument();
  });

  it('no elimina si se cancela la confirmación', async () => {
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);
    listarMensajesAPI.mockResolvedValue([mensajeNuevo]);

    render(<AdminMensajes usuarioActual={admin} />);

    fireEvent.click(await screen.findByRole('button', { name: 'Eliminar' }));

    expect(confirmSpy).toHaveBeenCalled();
    expect(eliminarMensajeAPI).not.toHaveBeenCalled();
  });

  it('oculta el eliminar para vendedores', async () => {
    listarMensajesAPI.mockResolvedValue([mensajeNuevo, mensajeLeido]);

    render(<AdminMensajes usuarioActual={vendedor} />);

    await screen.findAllByText('Ana Soto');
    expect(screen.getByRole('button', { name: 'Marcar leído' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Eliminar' })).not.toBeInTheDocument();
  });

  it('muestra el estado vacío', async () => {
    listarMensajesAPI.mockResolvedValue([]);

    render(<AdminMensajes usuarioActual={admin} />);

    expect(await screen.findByText('Aún no hay mensajes de contacto.')).toBeInTheDocument();
  });

  it('muestra el error de carga y permite recargar', async () => {
    listarMensajesAPI
      .mockRejectedValueOnce(new Error('Fallo de carga'))
      .mockResolvedValueOnce([mensajeNuevo]);

    render(<AdminMensajes usuarioActual={admin} />);

    expect(await screen.findByText('Fallo de carga')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Recargar' }));
    expect(await screen.findByText('Ana Soto')).toBeInTheDocument();
    expect(listarMensajesAPI).toHaveBeenCalledTimes(2);
  });

  it('muestra el error al recargar', async () => {
    listarMensajesAPI
      .mockResolvedValueOnce([mensajeNuevo])
      .mockRejectedValueOnce(new Error('Fallo de recarga'));

    render(<AdminMensajes usuarioActual={admin} />);

    await screen.findByText('Ana Soto');
    fireEvent.click(screen.getByRole('button', { name: 'Recargar' }));
    expect(await screen.findByText('Fallo de recarga')).toBeInTheDocument();
  });

  it('muestra errores al marcar como leído y eliminar', async () => {
    listarMensajesAPI.mockResolvedValueOnce([mensajeNuevo]);
    marcarMensajeLeidoAPI.mockRejectedValueOnce(new Error('No se pudo leer'));

    const { unmount } = render(<AdminMensajes usuarioActual={admin} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Marcar leído' }));
    expect(await screen.findByText('No se pudo leer')).toBeInTheDocument();
    unmount();

    vi.spyOn(window, 'confirm').mockReturnValue(true);
    listarMensajesAPI.mockResolvedValueOnce([mensajeNuevo]);
    eliminarMensajeAPI.mockRejectedValueOnce(new Error('No se pudo eliminar'));

    render(<AdminMensajes usuarioActual={admin} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Eliminar' }));
    expect(await screen.findByText('No se pudo eliminar')).toBeInTheDocument();
  });
});
