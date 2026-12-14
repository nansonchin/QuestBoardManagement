"use client";

import { Ref, useActionState, useRef } from "react";
import { AuthFormState, signInAction, signUpAction } from "./action";

function Field({
  label,
  name,
  type = "text",
  autoComplete,
  defaultValue,
  error,
  inputRef,
}: {
  label: string;
  name: string;
  type?: string;
  autoComplete?: string;
  defaultValue?: string;
  error?: string;
  inputRef?: Ref<HTMLInputElement>;
}) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        autoComplete={autoComplete}
        defaultValue={defaultValue}
        ref={inputRef}
        aria-invalid={Boolean(error)}
      />
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

const initialState: AuthFormState = {};

interface DemoInfo {
  accounts: readonly { email: string; label: string }[];
  password: string;
}

export function LoginForm({ demo }: { demo?: DemoInfo }) {
  const [state, formAction, pending] = useActionState(
    signInAction,
    initialState,
  );
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const fillDemo = (email: string) => {
    if (!demo || !emailRef.current || !passwordRef.current) return;
    emailRef.current.value = email;
    passwordRef.current.value = demo.password;
  };

  return (
    <form action={formAction} noValidate>
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        defaultValue={state.email}
        error={state.fieldErrors?.email?.[0]}
        inputRef={emailRef}
      />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        error={state.fieldErrors?.password?.[0]}
        inputRef={passwordRef}
      />
      {state.error && (
        <p className="field-error" role="alert">
          {state.error}
        </p>
      )}
      <button type="submit" className="btn-stamp" disabled={pending}>
        {pending ? "Signing in..." : "Sign in"}
      </button>

      {demo && (
        <div className="demo-accounts">
          <p>
            Development demo accounts. Shared password:{" "}
            <code>{demo.password}</code>
          </p>
          <ul>
            {demo.accounts.map((account) => (
              <li key={account.email}>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => fillDemo(account.email)}
                >
                  {account.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </form>
  );
}

export function SignUpForm() {
  const [state, formAction, pending] = useActionState(
    signUpAction,
    initialState,
  );
  const errors = state.fieldErrors;
  return (
    <form action={formAction} noValidate>
      <Field
        label="Adventurer name"
        name="name"
        autoComplete="nickname"
        error={errors?.name?.[0]}
      />
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        defaultValue={state.email}
        error={errors?.email?.[0]}
      />
      <Field
        label="Password (8 characters or more)"
        name="password"
        type="password"
        autoComplete="new-password"
        error={errors?.password?.[0]}
      />
      <Field
        label="Confirm password"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        error={errors?.confirmPassword?.[0]}
      />
      {state.error && (
        <p className="field-error" role="alert">
          {state.error}
        </p>
      )}
      <button type="submit" className="btn-stamp" disabled={pending}>
        {pending ? "Joining..." : "Join the guild"}
      </button>
    </form>
  );
}
