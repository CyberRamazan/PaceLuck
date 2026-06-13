import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

async function SignOutButton() {
  return (
    <form action="/auth/signout" method="post">
      <button
        type="submit"
        className="text-sm text-zinc-500 transition hover:text-white"
      >
        Выйти
      </button>
    </form>
  );
}

export async function Header() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <header className="border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/" className="text-xl font-bold tracking-tight text-white">
          <span className="text-purple-400">Спорт</span>Кейсы
        </Link>
        <nav className="flex items-center gap-6">
          <Link
            href="/"
            className="text-sm text-zinc-400 transition hover:text-white"
          >
            Кейсы
          </Link>
          {user ? (
            <>
              <Link
                href="/profile"
                className="text-sm text-zinc-400 transition hover:text-white"
              >
                Профиль
              </Link>
              <SignOutButton />
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm text-zinc-400 transition hover:text-white"
              >
                Вход
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-purple-600 px-4 py-1.5 text-sm font-medium text-white transition hover:bg-purple-500"
              >
                Регистрация
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
