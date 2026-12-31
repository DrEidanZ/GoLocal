import { Lock, Mail, User } from "lucide-react";

import AuthForm from "../components/ui/AuthForm";
import Field from "../components/ui/Field";

function Register({ onRegister, onBackToLogin }) {
  return (
    <AuthForm
      title="Create your account"
      subtitle="Food, stays and rides around Cebu."
      endpoint="register"
      submitLabel="Create account"
      busyLabel="Creating account…"
      switchText="Already have an account?"
      switchLabel="Sign in"
      onSwitch={onBackToLogin}
      onSuccess={onRegister}
    >
      <Field label="Name" icon={User} name="name" autoComplete="name" placeholder="Your name" maxLength={100} required />
      <Field label="Email" icon={Mail} type="email" name="email" autoComplete="email" placeholder="you@example.com" required />
      <Field label="Password" icon={Lock} type="password" name="password" autoComplete="new-password" placeholder="At least 6 characters" minLength={6} required />
    </AuthForm>
  );
}

export default Register;
