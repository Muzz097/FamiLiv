import {
    createContext,
    useContext,
    type Dispatch,
    type SetStateAction,
} from 'react';

export type AuthMode = 'login' | 'register';

export type LoginHouseState = {
    emailFilled: boolean;
    passwordFilled: boolean;
    passwordVisible: boolean;
    processing: boolean;
    hasError: boolean;
    succeeded: boolean;
};

export type RegisterHouseState = {
    nameValid: boolean;
    emailValid: boolean;
    passwordValid: boolean;
    passwordConfirmed: boolean;
    processing: boolean;
    hasError: boolean;
    succeeded: boolean;
};

export const INITIAL_LOGIN_HOUSE_STATE: LoginHouseState = {
    emailFilled: false,
    passwordFilled: false,
    passwordVisible: false,
    processing: false,
    hasError: false,
    succeeded: false,
};

export const INITIAL_REGISTER_HOUSE_STATE: RegisterHouseState = {
    nameValid: false,
    emailValid: false,
    passwordValid: false,
    passwordConfirmed: false,
    processing: false,
    hasError: false,
    succeeded: false,
};

export type PasswordRuleStatus = {
    minLength: boolean;
    hasLetter: boolean;
    hasNumber: boolean;
    valid: boolean;
};

/**
 * Mirrors AppServiceProvider::boot() -> Password::min(8)->letters()->numbers().
 * Used solely for presentational guidance; Laravel remains authoritative.
 */
export function evaluatePasswordRules(password: string): PasswordRuleStatus {
    const minLength = password.length >= 8;
    const hasLetter = /[a-zA-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);

    return {
        minLength,
        hasLetter,
        hasNumber,
        valid: minLength && hasLetter && hasNumber,
    };
}

export function isValidEmailFormat(email: string): boolean {
    const trimmed = email.trim();
    if (!trimmed) {
        return false;
    }

    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

type AuthHouseContextValue = {
    mode: AuthMode;
    setLoginState: Dispatch<SetStateAction<LoginHouseState>>;
    setRegisterState: Dispatch<SetStateAction<RegisterHouseState>>;
};

export const AuthHouseContext = createContext<AuthHouseContextValue | null>(
    null,
);

export function useAuthHouse(): AuthHouseContextValue {
    const context = useContext(AuthHouseContext);

    if (!context) {
        throw new Error('useAuthHouse must be used inside AuthLayout');
    }

    return context;
}
