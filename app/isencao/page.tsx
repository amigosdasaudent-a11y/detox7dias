import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Isenção de Responsabilidade — Detox Body Max",
  description:
    "O conteúdo do Detox Body Max é educativo e não substitui orientação médica ou nutricional.",
};

export default function IsencaoPage() {
  return (
    <div className="min-h-screen bg-[#F9FAFB] px-4 py-10 text-neutral-800 md:px-8">
      <div className="mx-auto max-w-3xl">
        <a href="/vendas.html" className="text-sm text-neutral-500 hover:underline">
          ← Voltar
        </a>
        <h1 className="mt-3 text-3xl font-extrabold">Isenção de Responsabilidade</h1>
        <p className="mt-1 text-sm text-neutral-500">Última atualização: dezembro de 2026</p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed">
          <section>
            <h2 className="text-lg font-bold">Conteúdo educativo</h2>
            <p className="mt-1">
              Todo o material do Detox Body Max — e-books, áudios, vídeos e informações no app —
              tem caráter educativo e informativo sobre alimentação e hábitos saudáveis. Não
              constitui prescrição médica, nutricional ou psicológica, nem substitui diagnóstico,
              tratamento ou acompanhamento profissional.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold">Resultados individuais</h2>
            <p className="mt-1">
              Cada pessoa é única. Os resultados variam de acordo com a alimentação, a rotina e as
              características de cada um. Não há garantia de resultados específicos, incluindo
              perda ou ganho de peso.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold">Consulte um profissional</h2>
            <p className="mt-1">
              Antes de iniciar qualquer mudança alimentar, procure um médico ou nutricionista,
              especialmente em caso de gestação, amamentação, infância, doenças diagnosticadas ou
              uso de medicamentos. Dietas à base de alimentos crus não são indicadas para todos.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold">Em caso de mal-estar</h2>
            <p className="mt-1">
              Interrompa o programa e procure atendimento médico. As informações aqui publicadas
              não devem ser usadas para autodiagnóstico ou automedicação.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold">Garantia</h2>
            <p className="mt-1">
              A garantia de 30 dias refere-se ao direito de reembolso da compra, conforme os{" "}
              <a href="/termos" className="font-semibold text-emerald-700 hover:underline">
                Termos de Uso
              </a>
              , e não a uma promessa de resultado.
            </p>
          </section>
        </div>

        <footer className="mt-10 border-t border-neutral-200 pt-6 text-xs text-neutral-500">
          <a href="/termos" className="hover:underline">
            Termos de Uso
          </a>{" "}
          ·{" "}
          <a href="/privacidade" className="hover:underline">
            Política de Privacidade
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
