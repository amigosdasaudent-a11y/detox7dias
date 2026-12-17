import InstallAppButton from "@/components/InstallAppButton";

export default function InstalarPage() {
  return (
    <div className="mx-auto w-full max-w-2xl flex-1 bg-[#FFF5F7] px-4 py-8 md:px-8">
      <a href="/inicio" className="text-sm text-neutral-500">
        ← Início
      </a>
      <h1 className="mt-2 text-2xl font-extrabold">⬇️ Instalar o app</h1>
      <p className="mt-2 text-sm text-neutral-600">
        Instale o Detox Body Max no seu celular ou computador para abrir com um toque, como um
        app — sem precisar digitar o endereço toda vez.
      </p>

      <InstallAppButton />

      <div className="mt-6 space-y-4">
        <section className="rounded-2xl bg-white p-5 shadow">
          <h2 className="font-bold">📱 Android (Chrome)</h2>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-neutral-600">
            <li>
              Toque no menu <b>⋮</b> (canto superior direito).
            </li>
            <li>
              Escolha <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.
            </li>
            <li>
              Confirme em <b>Instalar</b>. O ícone aparece na tela inicial.
            </li>
          </ol>
        </section>

        <section className="rounded-2xl bg-white p-5 shadow">
          <h2 className="font-bold">📱 iPhone / iPad (Safari)</h2>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-neutral-600">
            <li>
              Toque em <b>Compartilhar</b> (o quadrado com a seta para cima).
            </li>
            <li>
              Escolha <b>Adicionar à Tela de Início</b>.
            </li>
            <li>
              Toque em <b>Adicionar</b>. O ícone aparece na tela inicial.
            </li>
          </ol>
          <p className="mt-2 text-xs text-neutral-500">
            No iPhone é preciso usar o Safari (o Chrome do iPhone não tem essa opção).
          </p>
        </section>

        <section className="rounded-2xl bg-white p-5 shadow">
          <h2 className="font-bold">💻 Computador (Chrome / Edge)</h2>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-neutral-600">
            <li>
              Clique no ícone de <b>instalar</b> na barra de endereço (um monitorzinho com seta)
              ou no menu <b>⋮</b>.
            </li>
            <li>
              Escolha <b>Instalar Detox Body Max</b>.
            </li>
          </ol>
        </section>
      </div>

      <p className="mt-6 text-sm text-neutral-500">
        Depois de instalado, entre com seu e-mail e senha normalmente. O app abre direto a sua
        tela inicial.
      </p>
    </div>
  );
}
