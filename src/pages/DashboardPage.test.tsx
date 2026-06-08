import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { DashboardPage } from './DashboardPage';
import { useAuth } from '../context/AuthContext';
import { productApi } from '../api/productApi';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', () => ({
    useNavigate: () => mockNavigate,
    Link: ({ to, children, className }: { to: string; children: React.ReactNode; className?: string }) => (
        <a href={to} className={className}>{children}</a>
    ),
}));

vi.mock('../context/AuthContext', () => ({
    useAuth: vi.fn(),
}));

vi.mock('../api/productApi', () => ({
    productApi: {
        getProducts: vi.fn(),
    },
}));

describe('DashboardPage', () => {
    let mockLogout: ReturnType<typeof vi.fn>;

    const setupAuth = (overrides = {}) => {
        vi.mocked(useAuth).mockReturnValue({
            user: { role: 'user', username: 'Alice', id: 1, email: 'alice@example.com' },
            token: 'token',
            isLoading: false,
            isAuthenticated: true,
            authExpiredMessage: null,
            login: vi.fn(),
            logout: mockLogout,
            checkAuth: vi.fn().mockResolvedValue(true),
            clearAuthExpiredMessage: vi.fn(),
            ...overrides,
        });
    };

    beforeEach(() => {
        mockLogout = vi.fn();
        mockNavigate.mockClear();
        vi.mocked(productApi.getProducts).mockResolvedValue([]);
        setupAuth();
    });

    describe('前端元素', () => {
        it('顯示使用者名稱與歡迎訊息', async () => {
            setupAuth({ user: { role: 'user', username: 'Alice', id: 1, email: 'alice@example.com' } });
            render(<DashboardPage />);
            await waitFor(() => {
                expect(screen.getByText('Welcome, Alice 👋')).toBeInTheDocument();
            });
            expect(screen.getByText('A')).toBeInTheDocument();
        });

        it('user 角色不顯示「管理後台」連結', async () => {
            setupAuth({ user: { role: 'user', username: 'Bob', id: 2, email: 'bob@example.com' } });
            render(<DashboardPage />);
            await waitFor(() => expect(screen.queryByText('載入商品中...')).not.toBeInTheDocument());
            expect(screen.queryByRole('link', { name: /管理後台/ })).not.toBeInTheDocument();
        });

        it('admin 角色顯示「管理後台」連結', async () => {
            setupAuth({ user: { role: 'admin', username: 'Alice', id: 1, email: 'alice@example.com' } });
            render(<DashboardPage />);
            await waitFor(() => {
                expect(screen.getByRole('link', { name: /管理後台/ })).toHaveAttribute('href', '/admin');
            });
        });

        it('商品載入中顯示 loading 狀態', () => {
            vi.mocked(productApi.getProducts).mockImplementation(() => new Promise(() => {}));
            render(<DashboardPage />);
            expect(screen.getByText('載入商品中...')).toBeInTheDocument();
        });
    });

    describe('Mock API', () => {
        it('成功載入商品後顯示商品列表', async () => {
            vi.mocked(productApi.getProducts).mockResolvedValue([
                { id: 1, name: '商品A', description: '描述A', price: 100 },
                { id: 2, name: '商品B', description: '描述B', price: 200 },
            ]);
            render(<DashboardPage />);
            await waitFor(() => {
                expect(screen.getByText('商品A')).toBeInTheDocument();
                expect(screen.getByText('NT$ 100')).toBeInTheDocument();
                expect(screen.getByText('商品B')).toBeInTheDocument();
                expect(screen.getByText('NT$ 200')).toBeInTheDocument();
            });
            expect(screen.queryByText('載入商品中...')).not.toBeInTheDocument();
        });

        it('載入商品失敗時顯示錯誤訊息', async () => {
            vi.mocked(productApi.getProducts).mockRejectedValue({
                response: { status: 500, data: { message: '伺服器錯誤' } },
            });
            render(<DashboardPage />);
            await waitFor(() => {
                expect(screen.getByText('伺服器錯誤')).toBeInTheDocument();
            });
            expect(screen.queryByText('商品A')).not.toBeInTheDocument();
        });

        it('載入失敗且無 response 時顯示預設錯誤訊息', async () => {
            vi.mocked(productApi.getProducts).mockRejectedValue(new Error('network error'));
            render(<DashboardPage />);
            await waitFor(() => {
                expect(screen.getByText('無法載入商品資料')).toBeInTheDocument();
            });
        });

        it('401 錯誤時不顯示錯誤訊息（由 axios interceptor 處理）', async () => {
            vi.mocked(productApi.getProducts).mockRejectedValue({
                response: { status: 401, data: {} },
            });
            render(<DashboardPage />);
            await waitFor(() => expect(screen.queryByText('載入商品中...')).not.toBeInTheDocument());
            expect(screen.queryByText('無法載入商品資料')).not.toBeInTheDocument();
            expect(screen.queryByText('伺服器錯誤')).not.toBeInTheDocument();
        });
    });

    describe('function 邏輯', () => {
        it('點擊登出後呼叫 logout 並導向 /login', async () => {
            render(<DashboardPage />);
            await waitFor(() => expect(screen.queryByText('載入商品中...')).not.toBeInTheDocument());
            const user = userEvent.setup();
            await user.click(screen.getByRole('button', { name: '登出' }));
            expect(mockLogout).toHaveBeenCalledTimes(1);
            expect(mockNavigate).toHaveBeenCalledWith('/login', { replace: true, state: null });
        });
    });
});
