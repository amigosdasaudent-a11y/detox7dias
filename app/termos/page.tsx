import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Termos de Uso — Detox Body Max",
  description: "Termos de uso do Kit Detox Digital e do app Detox Body Max.",
};

export default function TermosPage() {
  return (
    <div className="min-h-screen bg-[#F9FAFB] px-4 py-10 text-neutral-800 md:px-8">
      <div className="mx-auto max-w-3xl">
        <a href="/vendas.html" className="text-sm text-neutral-500 hover:underline">
          ← Voltar
        </a>
        <h1 className="mt-3 text-3xl font-extrabold">Termos de Uso</h1>
        <p className="mt-1 text-sm text-neutral-500">Última atualização: dezembro de 2026</p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed">
          <section>
            <h2 className="text-lg font-bold">1. Sobre o serviço</h2>
            <p className="mt-1">
              O Detox Body Max é um produto digital educativo que reúne e-books, áudios e vídeos
              sobre alimentação e hábitos saudáveis, disponibilizados em um aplicativo web. Ao
              contratar qualquer plano, você concorda com estes Termos de Uso.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold">2. Planos e pagamento</h2>
            <ul className="mt-1 list-disc space-y-1 pl-5">
              <li>
                <b>Essencial:</b> assinatura mensal renovada automaticamente até o cancelamento.
              </li>
              <li>
                <b>Completo:</b> pagamento único com acesso por 12 meses, podendo ser parcelado no
                cartão de crédito.
              </li>
              <li>
                <b>Vitalício:</b> pagamento único com acesso sem prazo de expiração, podendo ser
                parcelado no cartão de crédito.
              </li>
            </ul>
            <p className="mt-2">
              Os pagamentos são processados por meio de provedor seguro. Valores, parcelamento e
              condições podem ser alterados a qualquer momento, respeitando as compras já
              realizadas.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold">3. Acesso e uso</h2>
            <p className="mt-1">
              O acesso é pessoal e intransferível, vinculado ao e-mail informado na compra. Não é
              permitido compartilhar a senha, copiar, revender ou redistribuir os conteúdos sem
              autorização por escrito.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold">4. Garantia de 30 dias</h2>
            <p className="mt-1">
              Você pode solicitar o reembolso integral em até 30 dias após a compra, conforme o
              direito de arrependimento previsto no Código de Defesa do Consumidor, entrando em
              contato pelo canal informado no e-mail de confirmação da compra.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold">5. Conteúdo educativo</h2>
            <p className="mt-1">
              Os conteúdos têm finalidade educativa e informativa. Não substituem consulta,
              diagnóstico ou tratamento médico ou nutricional. Veja também a página de{" "}
              <a href="/isencao" className="font-semibold text-emerald-700 hover:underline">
                Isenção de Responsabilidade
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold">6. Propriedade intelectual</h2>
            <p className="mt-1">
              Textos, imagens, vídeos, áudios e materiais do Detox Body Max são protegidos por
              direitos autorais e destinados ao uso pessoal do cliente.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold">7. Contato e alterações</h2>
            <p className="mt-1">
              Dúvidas sobre estes termos podem ser enviadas para{" "}
              <a href="mailto:amigosdasuade.net@gmail.com" className="font-semibold text-emerald-700 hover:underline">
                amigosdasuade.net@gmail.com
              </a>{" "}
              ou pelo WhatsApp{" "}
              <a href="https://wa.me/5521986599234" className="font-semibold text-emerald-700 hover:underline">
                (21) 98659-9234
              </a>
              . Estes termos podem ser atualizados; a versão vigente estará sempre nesta página.
            </p>
          </section>
        </div>

        <footer className="mt-10 border-t border-neutral-200 pt-6 text-xs text-neutral-500">
          <a href="/privacidade" className="hover:underline">
            Política de Privacidade
          </a>{" "}
          ·{" "}
          <a href="/isencao" className="hover:underline">
            Isenção de Responsabilidade
          </a>
          <p className="mt-3">© 2026 Detox Body Max. Todos os direitos reservados.</p>
          <p className="mt-1">
            CNPJ 35.536.934/0001-27 · WhatsApp{" "}
            <a href="https://wa.me/5521986599234" className="hover:underline">
              (21) 98659-9234
            </a>{" "}
            ·{" "}
            <a href="mailto:amigosdasuade.net@gmail.com" className="hover:underline">
              amigosdasuade.net@gmail.com
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
}
