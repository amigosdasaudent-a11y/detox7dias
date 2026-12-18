import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Política de Privacidade — Detox Body Max",
  description: "Como o Detox Body Max trata seus dados pessoais.",
};

export default function PrivacidadePage() {
  return (
    <div className="min-h-screen bg-[#F9FAFB] px-4 py-10 text-neutral-800 md:px-8">
      <div className="mx-auto max-w-3xl">
        <a href="/vendas.html" className="text-sm text-neutral-500 hover:underline">
          ← Voltar
        </a>
        <h1 className="mt-3 text-3xl font-extrabold">Política de Privacidade</h1>
        <p className="mt-1 text-sm text-neutral-500">Última atualização: dezembro de 2026</p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed">
          <section>
            <h2 className="text-lg font-bold">1. Dados que coletamos</h2>
            <ul className="mt-1 list-disc space-y-1 pl-5">
              <li>E-mail e, quando informado, nome — para criar sua conta e liberar o acesso.</li>
              <li>
                Dados de compra e assinatura (plano, status e identificadores do cliente junto ao
                provedor de pagamento). Não armazenamos números completos de cartão.
              </li>
              <li>
                Informações de uso do app necessárias para o funcionamento do serviço, como
                progresso no acompanhamento e respostas do quiz.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold">2. Como usamos os dados</h2>
            <p className="mt-1">
              Usamos seus dados para fornecer e liberar o acesso aos conteúdos, processar
              pagamentos, prestar suporte, enviar comunicações sobre a sua compra e cumprir
              obrigações legais.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold">3. Compartilhamento</h2>
            <p className="mt-1">
              Seus dados são compartilhados apenas com prestadores necessários ao serviço, como
              provedor de hospedagem, banco de dados e processamento de pagamentos, sempre para as
              finalidades acima. Não vendemos seus dados pessoais.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold">4. Segurança e retenção</h2>
            <p className="mt-1">
              Aplicamos medidas técnicas e administrativas para proteger seus dados, incluindo
              controle de acesso e senhas protegidas. Os dados são mantidos pelo tempo necessário
              à prestação do serviço e ao cumprimento de obrigações legais.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold">5. Seus direitos (LGPD)</h2>
            <p className="mt-1">
              Nos termos da Lei Geral de Proteção de Dados (Lei nº 13.709/2018), você pode
              solicitar a confirmação do tratamento, o acesso, a correção, a portabilidade, a
              anonimização ou a exclusão dos seus dados pessoais, bem como a revogação do
              consentimento.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold">6. Contato</h2>
            <p className="mt-1">
              Para exercer seus direitos ou tirar dúvidas sobre esta política, entre em contato
              pelo e-mail{" "}
              <a href="mailto:amigosdasuade.net@gmail.com" className="font-semibold text-emerald-700 hover:underline">
                amigosdasuade.net@gmail.com
              </a>{" "}
              ou pelo WhatsApp{" "}
              <a href="https://wa.me/5521986599234" className="font-semibold text-emerald-700 hover:underline">
                (21) 98659-9234
              </a>
              .
            </p>
          </section>
        </div>

        <footer className="mt-10 border-t border-neutral-200 pt-6 text-xs text-neutral-500">
          <a href="/termos" className="hover:underline">
            Termos de Uso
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
