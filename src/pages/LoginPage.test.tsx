import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { LoginPage } from './LoginPage';
import { useAuth } from '../context/AuthContext';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', () => ({
    useNavigate: () => mockNavigate,
}));

vi.mock('../context/AuthContext', () => ({
    useAuth: vi.fn(),
}));

describe('LoginPage', () => {
    let mockLogin: ReturnType<typeof vi.fn>;
    let mockClearAuthExpiredMessage: ReturnType<typeof vi.fn>;

    const setupAuth = (overrides = {}) => {
        vi.mocked(useAuth).mockReturnValue({
            user: null,
            token: null,
            isLoading: false,
            isAuthenticated: false,
            authExpiredMessage: null,
            login: mockLogin,
            logout: vi.fn(),
            checkAuth: vi.fn().mockResolvedValue(false),
            clearAuthExpiredMessage: mockClearAuthExpiredMessage,
            ...overrides,
        });
    };

    beforeEach(() => {
        mockLogin = vi.fn().mockResolvedValue(undefined);
        mockClearAuthExpiredMessage = vi.fn();
        mockNavigate.mockClear();
        setupAuth();
    });

    describe('前端元素', () => {
        it('渲染登入表單的基本元素', () => {
            render(<LoginPage />);
            expect(document.getElementById('email')).toBeInTheDocument();
            expect(document.getElementById('password')).toBeInTheDocument();
            expect(screen.getByRole('button', { name: '登入' })).toBeInTheDocument();
        });

        it('未登入狀態下不自動跳轉', () => {
            setupAuth({ isAuthenticated: false });
            render(<LoginPage />);
            expect(mockNavigate).not.toHaveBeenCalled();
        });

        it('已登入狀態下自動跳轉至 /dashboard', () => {
            setupAuth({ isAuthenticated: true });
            render(<LoginPage />);
            expect(mockNavigate).toHaveBeenCalledWith('/dashboard', { replace: true });
        });

        it('顯示 authExpiredMessage 錯誤訊息', () => {
            setupAuth({ authExpiredMessage: '登入已逾時，請重新登入' });
            render(<LoginPage />);
            expect(screen.getByRole('alert')).toHaveTextContent('登入已逾時，請重新登入');
            expect(mockClearAuthExpiredMessage).toHaveBeenCalledTimes(1);
        });

        it('登入中狀態下按鈕顯示 loading 並禁用輸入', async () => {
            mockLogin.mockImplementation(() => new Promise(() => {}));
            const user = userEvent.setup();
            render(<LoginPage />);

            await user.type(screen.getByLabelText('電子郵件'), 'user@example.com');
            await user.type(screen.getByLabelText('密碼'), 'password123');
            await user.click(screen.getByRole('button', { name: '登入' }));

            expect(screen.getByRole('button')).toHaveTextContent('登入中...');
            expect(document.getElementById('email')).toBeDisabled();
            expect(document.getElementById('password')).toBeDisabled();
        });

        it('檢查測試環境提示', () => {
            vi.stubEnv('VITE_API_URL', '');
            render(<LoginPage />);
            expect(screen.getByText(/測試帳號/)).toBeInTheDocument();
            vi.unstubAllEnvs();
        });
    });

    describe('function 邏輯', () => {
        it('Email 格式正確時不顯示錯誤', async () => {
            const user = userEvent.setup();
            render(<LoginPage />);
            await user.type(screen.getByLabelText('電子郵件'), 'user@example.com');
            await user.type(screen.getByLabelText('密碼'), 'password123');
            await user.click(screen.getByRole('button', { name: '登入' }));
            expect(screen.queryByText('請輸入有效的 Email 格式')).not.toBeInTheDocument();
        });

        it('Email 格式錯誤時顯示錯誤訊息', async () => {
            const user = userEvent.setup();
            render(<LoginPage />);
            await user.type(screen.getByLabelText('電子郵件'), 'notanemail');
            await user.type(screen.getByLabelText('密碼'), 'password123');
            await user.click(screen.getByRole('button', { name: '登入' }));
            expect(screen.getByText('請輸入有效的 Email 格式')).toBeInTheDocument();
            expect(mockLogin).not.toHaveBeenCalled();
        });

        it('密碼少於 8 個字元時顯示錯誤訊息', async () => {
            const user = userEvent.setup();
            render(<LoginPage />);
            await user.type(screen.getByLabelText('電子郵件'), 'user@example.com');
            await user.type(screen.getByLabelText('密碼'), 'abc123');
            await user.click(screen.getByRole('button', { name: '登入' }));
            expect(screen.getByText('密碼必須至少 8 個字元')).toBeInTheDocument();
            expect(mockLogin).not.toHaveBeenCalled();
        });

        it('密碼不含數字時顯示錯誤訊息', async () => {
            const user = userEvent.setup();
            render(<LoginPage />);
            await user.type(screen.getByLabelText('電子郵件'), 'user@example.com');
            await user.type(screen.getByLabelText('密碼'), 'abcdefgh');
            await user.click(screen.getByRole('button', { name: '登入' }));
            expect(screen.getByText('密碼必須包含英文字母和數字')).toBeInTheDocument();
            expect(mockLogin).not.toHaveBeenCalled();
        });

        it('密碼不含英文字母時顯示錯誤訊息', async () => {
            const user = userEvent.setup();
            render(<LoginPage />);
            await user.type(screen.getByLabelText('電子郵件'), 'user@example.com');
            await user.type(screen.getByLabelText('密碼'), '12345678');
            await user.click(screen.getByRole('button', { name: '登入' }));
            expect(screen.getByText('密碼必須包含英文字母和數字')).toBeInTheDocument();
            expect(mockLogin).not.toHaveBeenCalled();
        });

        it('成功登入流程', async () => {
            const user = userEvent.setup();
            render(<LoginPage />);

            await user.type(screen.getByLabelText('電子郵件'), 'test@example.com');
            await user.type(screen.getByLabelText('密碼'), 'password123');
            await user.click(screen.getByRole('button', { name: '登入' }));

            expect(mockLogin).toHaveBeenCalledWith('test@example.com', 'password123');
            await waitFor(() => {
                expect(mockNavigate).toHaveBeenCalledWith('/dashboard', { replace: true });
            });
        });
    });

    describe('Mock API', () => {
        it('登入失敗時顯示 API 回傳的錯誤訊息', async () => {
            mockLogin.mockRejectedValue({ response: { data: { message: '帳號或密碼錯誤' } } });
            const user = userEvent.setup();
            render(<LoginPage />);

            await user.type(screen.getByLabelText('電子郵件'), 'user@example.com');
            await user.type(screen.getByLabelText('密碼'), 'password123');
            await user.click(screen.getByRole('button', { name: '登入' }));

            await waitFor(() => {
                expect(screen.getByRole('alert')).toHaveTextContent('帳號或密碼錯誤');
            });
            expect(screen.getByRole('button', { name: '登入' })).not.toBeDisabled();
        });

        it('登入失敗且無 response 時顯示預設錯誤訊息', async () => {
            mockLogin.mockRejectedValue(new Error('network error'));
            const user = userEvent.setup();
            render(<LoginPage />);

            await user.type(screen.getByLabelText('電子郵件'), 'user@example.com');
            await user.type(screen.getByLabelText('密碼'), 'password123');
            await user.click(screen.getByRole('button', { name: '登入' }));

            await waitFor(() => {
                expect(screen.getByRole('alert')).toHaveTextContent('登入失敗，請稍後再試');
            });
            expect(screen.getByRole('button', { name: '登入' })).not.toBeDisabled();
        });
    });
});
