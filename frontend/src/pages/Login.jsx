import { Lock, Mail } from "lucide-react";

import AuthForm from "../components/ui/AuthForm";
import Field from "../components/ui/Field";

function Login({ onLogin, onRegister }) {
  return (
    <AuthForm
      title="Welcome back"
      subtitle="Sign in to explore your city."
      endpoint="login"
      submitLabel="Sign in"
      busyLabel="Signing in…"
      switchText="New to GoLocal?"
      switchLabel="Create an account"
      onSwitch={onRegister}
      onSuccess={onLogin}
    >
      <Field label="Email" icon={Mail} type="email" name="email" autoComplete="email" placeholder="you@example.com" required />
      <Field label="Password" icon={Lock} type="password" name="password" autoComplete="current-password" placeholder="Your password" required />
    </AuthForm>
  );
}

export default Login;
