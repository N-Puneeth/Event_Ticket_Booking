import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import HealthStatus from './HealthStatus';

function renderWithQuery(ui) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
}

function mockFetch(status, body) {
  global.fetch = jest.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  });
}

afterEach(() => {
  delete global.fetch;
});

describe('HealthStatus', () => {
  it('shows a connected status when the API and database are up', async () => {
    mockFetch(200, { status: 'ok', database: 'connected' });
    renderWithQuery(<HealthStatus />);

    expect(await screen.findByText('API online, database connected')).toBeInTheDocument();
    expect(global.fetch).toHaveBeenCalledWith('/api/health');
  });

  it('shows a database warning when the API returns 503', async () => {
    mockFetch(503, { status: 'degraded', database: 'disconnected' });
    renderWithQuery(<HealthStatus />);

    expect(await screen.findByText('API online, database disconnected')).toBeInTheDocument();
  });

  it('shows offline when the request fails', async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error('network down'));
    renderWithQuery(<HealthStatus />);

    expect(await screen.findByText('API offline')).toBeInTheDocument();
  });
});
