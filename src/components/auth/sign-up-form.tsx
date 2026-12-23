import Input from '@components/ui/input';
import PasswordInput from '@components/ui/password-input';
import Button from '@components/ui/button';
import { useForm } from 'react-hook-form';
import Logo from '@components/ui/logo';
import { useSignUpMutation, SignUpInputType } from '@framework/auth/use-signup';
import Link from '@components/ui/link';
import { ROUTES } from '@utils/routes';
import { useTranslation } from 'next-i18next';
import { useState } from 'react';
import { isAxiosError } from 'axios';
import { getAuthErrorMessage, getValidationMessage } from '@utils/login-error-message';

// Khoá `errors` BE trả (FormRequest register) → tên ô của form.
const API_FIELD_TO_FORM_FIELD: Record<string, keyof SignUpInputType> = {
    name: 'name',
    email: 'email',
    password: 'password',
    password_confirmation: 'confirmPassword',
};

const SignUpForm: React.FC = () => {
    const { t } = useTranslation();
    const { t: tc } = useTranslation('common');
    const { mutate: signUp, isPending } = useSignUpMutation();
    const {
        register,
        handleSubmit,
        getValues,
        setError,
        reset,
        formState: { errors },
    } = useForm<SignUpInputType>();
    const [successMessage, setSuccessMessage] = useState<string | null>()
    function onSubmit({ name, email, password, confirmPassword }: SignUpInputType) {
        signUp({
            name,
            email,
            password,
            confirmPassword
        },
            {
                onSuccess: (data) => {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                    setSuccessMessage(data.data.message)
                    reset()
                },
                onError: (error: unknown) => {
                    const data = isAxiosError(error) ? error.response?.data : undefined;
                    window.scrollTo({ top: 400, behavior: 'smooth' });
                    // 422: câu của BE (đã theo Accept-Language) hiện dưới đúng ô; câu chung chỉ khi không có lỗi theo trường.
                    let hasFieldError = false;
                    for (const [apiField, formField] of Object.entries(API_FIELD_TO_FORM_FIELD)) {
                        const fieldMessage = data?.errors?.[apiField]?.[0];
                        if (typeof fieldMessage === 'string' && fieldMessage) {
                            setError(formField, { type: 'server', message: fieldMessage });
                            hasFieldError = true;
                        }
                    }
                    if (!hasFieldError) {
                        setError("root", {
                            type: "manual",
                            // 403 / 429 (giây chờ) / mạng / 5xx qua helper chung; ca lạ giữ câu "Đăng ký thất bại".
                            message:
                                getValidationMessage(error) ??
                                getAuthErrorMessage(error, tc, t('forms:register-failed')),
                        });
                    }
                }
            }
        );
    }
    return (
        <div className="py-5 px-5 sm:px-8 bg-white mx-auto rounded-lg w-full sm:w-96 md:w-450px border border-gray-300">
            <div className="text-center mb-6 pt-2.5">
                <div>
                    <Logo />
                </div>
                <p className="text-sm md:text-base text-body mt-2 mb-8 sm:mb-10">
                    {t('common:registration-helper')}{' '}
                    <Link
                        href={ROUTES.TERMS}
                        className="text-heading underline hover:no-underline focus:outline-none"
                    >
                        {t('common:text-terms')}
                    </Link>{' '}
                    &amp;{' '}
                    <Link
                        href={ROUTES.POLICY}
                        className="text-heading underline hover:no-underline focus:outline-none"
                    >
                        {t('common:text-policy')}
                    </Link>
                </p>
                {successMessage && (
                    <div className="text-sm text-green-600 text-center italic mt-2">
                        {successMessage}
                    </div>
                )}
                {errors.root && (
                    <div className="text-sm text-red-600 text-center italic mt-2">
                        {errors.root.message}
                    </div>
                )}
            </div>
            <form
                onSubmit={handleSubmit(onSubmit)}
                className="flex flex-col justify-center"
                noValidate
            >
                <div className="flex flex-col space-y-4">
                    <Input
                        labelKey={t('forms:label-name')}
                        type="text"
                        variant="solid"
                        {...register('name', {
                            required: `${t('forms:name-required')}`,
                        })}
                        errorKey={errors.name?.message}
                    />
                    <Input
                        labelKey={t('forms:label-email')}
                        type="email"
                        variant="solid"
                        {...register('email', {
                            required: `${t('forms:email-required')}`,
                            pattern: {
                                value:
                                    /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
                                message: t('forms:email-error'),
                            },
                        })}
                        errorKey={errors.email?.message}
                    />
                    <PasswordInput
                        labelKey={t('forms:label-password')}
                        errorKey={errors.password?.message}
                        {...register('password', {
                            required: `${t('forms:password-required')}`,
                        })}
                    />
                    <PasswordInput
                        labelKey={t('forms:label-confirm-password')}
                        errorKey={errors.confirmPassword?.message}
                        {...register("confirmPassword", {
                            required: `${t('forms:password-confirm-required')}`,
                            validate: (value) => value === getValues('password') || t('forms:password-mismatch'),
                        })}
                        className="mb-4"
                    />
                    <div className="relative">
                        <Button
                            type="submit"
                            loading={isPending}
                            disabled={isPending}
                            className="h-11 md:h-12 w-full mt-2"
                        >
                            {t('common:text-register')}
                        </Button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default SignUpForm;
