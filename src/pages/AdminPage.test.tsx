import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { AdminPage } from './AdminPage';
import { useAuth } from '../context/AuthContext';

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

describe('AdminPage', () => {
    let mockLogout: ReturnType<typeof vi.fn>;

    const setupAuth = (overrides = {}) => {
        vi.mocked(useAuth).mockReturnValue({
            user: { role: 'admin', username: 'Alice', id: 1, email: 'alice@example.com' },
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
        setupAuth();
    });

    describe('前端元素', () => {
        it('渲染管理後台的基本元素', () => {
            render(<AdminPage />);
            expect(screen.getByText('🛠️ 管理後台')).toBeInTheDocument();
            expect(screen.getByRole('link', { name: /返回/ })).toHaveAttribute('href', '/dashboard');
            expect(screen.getByRole('button', { name: '登出' })).toBeInTheDocument();
        });

        it('admin 角色顯示「管理員」badge', () => {
            setupAuth({ user: { role: 'admin', username: 'Alice', id: 1, email: 'alice@example.com' } });
            render(<AdminPage />);
            expect(screen.getByText('管理員')).toBeInTheDocument();
        });

        it('非 admin 角色顯示「一般用戶」badge', () => {
            setupAuth({ user: { role: 'user', username: 'Bob', id: 2, email: 'bob@example.com' } });
            render(<AdminPage />);
            expect(screen.getByText('一般用戶')).toBeInTheDocument();
        });

        it('頁面顯示管理員功能說明區塊', () => {
            render(<AdminPage />);
            expect(screen.getByText('只有 admin 角色可以訪問')).toBeInTheDocument();
            expect(screen.getByText('user 角色會被重定向')).toBeInTheDocument();
            expect(screen.getByText('受路由守衛保護')).toBeInTheDocument();
        });
    });

    describe('function 邏輯', () => {
        it('點擊登出後呼叫 logout 並導向 /login', async () => {
            const user = userEvent.setup();
            render(<AdminPage />);
            await user.click(screen.getByRole('button', { name: '登出' }));
            expect(mockLogout).toHaveBeenCalledTimes(1);
            expect(mockNavigate).toHaveBeenCalledWith('/login', { replace: true, state: null });
        });
    });
});
