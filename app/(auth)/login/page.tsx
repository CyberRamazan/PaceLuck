import { Suspense } from "react";
import LoginForm from "./LoginForm";

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-zinc-500">Загрузка...</div>}>
      <LoginForm />
    </Suspense>
  );
}
