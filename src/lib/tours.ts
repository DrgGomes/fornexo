/**
 * Roteiros do tour guiado pelo Korvo (mascote).
 * target: lista de seletores; usa o primeiro visivel. "@x" = [data-tour="x"]. Sem alvo, o passo aparece centralizado.
 * optional: se nenhum alvo estiver visivel, o passo e pulado.
 * pose: "happy" (animado) ou "think" (explicando). Padrao: com alvo = happy, sem alvo = think.
 */
export type TourStep = { target?: string[]; title: string; body: string; optional?: boolean; pose?: "happy" | "think" };
export type Tour = {
  id: string;
  role: "SUPPLIER" | "RESELLER";
  match: RegExp;
  label: string;
  /** conquista desbloqueada ao concluir */
  badge: string;
  /** pagina para sugerir em "continue a jornada" */
  href?: string;
  welcome?: boolean;
  steps: TourStep[];
};

export const XP_PER_STEP = 10;
export const XP_COMPLETE_BONUS = 50;

const nav = (href: string) => [`@nav:${href}`, "@nav:more"];

export const TOURS: Tour[] = [
  /* ---------------- Fornecedor ---------------- */
  {
    id: "f-welcome",
    role: "SUPPLIER",
    match: /^\/f$/,
    label: "Primeiro voo",
    badge: "Primeiro voo",
    href: "/f",
    welcome: true,
    steps: [
      { pose: "happy", title: "Oi! Eu sou o Korvo", body: "Vou te mostrar o painel em menos de 2 minutos. Cada passo lido vale XP e, no fim, você desbloqueia sua primeira conquista. Bora?" },
      { target: ["@checklist"], title: "Sua lista de missões", body: "Comece por aqui: cadastrar produtos, configurar o PIX, montar sua página e trazer o primeiro revendedor. Cada item feito some da lista.", optional: true },
      { target: ["@stats"], title: "O placar da sua loja", body: "Faturamento do dia e do mês, lucro estimado e ticket médio. Atualiza sozinho a cada pedido pago." },
      { target: nav("/f/produtos"), title: "Produtos", body: "É aqui que tudo começa. Fotos (do celular, de link ou do Google Drive), variações, estoque e preços. É o que seus revendedores vão anunciar." },
      { target: ["@nav:/f/importados"], title: "Atalho secreto: Importados", body: "Com a extensão, você copia um anúncio do Mercado Livre, Shopee, TikTok ou Temu e cadastra com um clique. Economiza horas!", optional: true },
      { target: nav("/f/pedidos"), title: "Pedidos", body: "Quando um revendedor vende, o pedido cai aqui com a etiqueta do marketplace. Você imprime o cupom com código de barras e acompanha cada etapa." },
      { target: nav("/f/bipagem"), title: "Bipagem", body: "Bipou, atualizou! Use o leitor ou a câmera do celular para mudar o status: separando, embalado, enviado. O revendedor vê na hora." },
      { target: nav("/f/revendedores"), title: "Revendedores", body: "Seu time de vendas. Aprove cadastros, veja saldo e pedidos, redefina senha e copie o link de cadastro para divulgar." },
      { target: nav("/f/minha-pagina"), title: "Minha página", body: "A vitrine que convence novos revendedores. Edite tudo aqui ou suba o seu próprio HTML." },
      { target: nav("/f/financeiro"), title: "Financeiro", body: "Depósitos, saldo nas carteiras e faturamento por período. Dinheiro organizado, sem planilha." },
      { target: nav("/f/configuracoes"), title: "Configurações", body: "Dica de ouro: ligue o PIX automático (Mercado Pago ou 2RPay). O revendedor paga e o pedido confirma sozinho." },
      { target: ["@bell"], title: "Fique de olho no sino", body: "Eu aviso aqui quando chega pedido, depósito, mensagem ou devolução." },
      { target: ["@tour-btn"], title: "Me chame quando quiser", body: "Este botão abre o tour da tela em que você está. Cada tela tem a sua conquista. Que tal colecionar todas?" },
    ],
  },
  {
    id: "f-produtos",
    role: "SUPPLIER",
    match: /^\/f\/produtos$/,
    label: "Produtos",
    badge: "Curador do catálogo",
    href: "/f/produtos",
    steps: [
      { target: ["@page-actions"], title: "Novo produto", body: "Cadastre um produto do zero ou importe vários de uma vez por planilha." },
      { target: ["@search"], title: "Ache qualquer coisa", body: "Busque por nome, SKU ou código de barras. Funciona enquanto você digita." },
      { target: ["@list"], title: "Seu catálogo", body: "Toque em um produto para editar fotos, preços, variações e estoque." },
      { target: ['[data-tour="row-menu"] button'], title: "Os 3 pontinhos", body: "Aqui você duplica, pausa, ativa ou exclui. Duplicar é ótimo para produtos parecidos!", optional: true },
    ],
  },
  {
    id: "f-produto-form",
    role: "SUPPLIER",
    match: /^\/f\/produtos\/(novo|(?!importar)[\w-]+)$/,
    label: "Cadastro de produto",
    badge: "Mestre do cadastro",
    href: "/f/produtos/novo",
    steps: [
      { target: ["@pf-basic"], title: "O básico", body: "Nome, SKU, marca e categoria. Capriche no nome: é o que o revendedor vê primeiro." },
      { target: ["@pf-photos"], title: "Fotos que vendem", body: "Envie do celular, cole links (até do Google Drive) e informe a pasta com todas as fotos. O revendedor baixa tudo de uma vez." },
      { target: ["@pf-texts"], title: "Textos prontos", body: "Títulos e descrição que o revendedor copia com um toque. Quanto melhor aqui, mais ele vende." },
      { target: ["@pf-variants"], title: "Variações e estoque", body: "Cor, tamanho e o que mais precisar. Cada variação tem SKU e estoque próprios." },
      { target: ["@pf-prices"], title: "Preços e margem", body: "Preço para o revendedor, venda sugerida e seu custo. Só você vê o custo e a margem." },
      { target: ["@pf-publish"], title: "No ar!", body: "Ative para aparecer no catálogo. Destaques aparecem primeiro para os revendedores." },
      { target: ["@save-bar"], title: "Não esqueça de salvar", body: "Nada vai ao ar até você clicar em Salvar produto." },
    ],
  },
  {
    id: "f-pedidos",
    role: "SUPPLIER",
    match: /^\/f\/pedidos$/,
    label: "Pedidos",
    badge: "Rei da expedição",
    href: "/f/pedidos",
    steps: [
      { target: ["@tabs"], title: "Etapas do pedido", body: "Aguardando pagamento, confirmado, separando, embalado, enviado. Toque para filtrar.", optional: true },
      { target: ["@search"], title: "Busca rápida", body: "Procure pelo número do pedido, cliente ou revendedor." },
      { target: ["@page-actions"], title: "Imprimir em lote", body: "Cupons com código de barras e etiquetas de vários pedidos de uma vez. Muito mais rápido!", optional: true },
      { target: ["@list"], title: "Cada pedido", body: "Abra para ver itens, etiqueta, observações e mudar o status." },
    ],
  },
  {
    id: "f-bipagem",
    role: "SUPPLIER",
    match: /^\/f\/bipagem$/,
    label: "Bipagem",
    badge: "Bipador veloz",
    href: "/f/bipagem",
    steps: [
      { target: ["@scan-status"], title: "Escolha a etapa", body: "Primeiro diga para qual status o pedido vai quando você bipar." },
      { target: ["@scan-input"], title: "Bip!", body: "Use o leitor, digite o número ou abra a câmera do celular. O revendedor recebe a atualização na hora." },
    ],
  },
  {
    id: "f-revendedores",
    role: "SUPPLIER",
    match: /^\/f\/revendedores$/,
    label: "Revendedores",
    badge: "Recrutador",
    href: "/f/revendedores",
    steps: [
      { target: ["@signup-link"], title: "Seu link mágico", body: "Copie e mande no WhatsApp. Ele abre sua página de revenda com o formulário de cadastro." },
      { target: ["@page-actions"], title: "Cadastrar manualmente", body: "Prefere criar o acesso você mesmo? É por aqui." },
      { target: ["@tabs"], title: "Aprovações", body: "Novos cadastros esperam em Aguardando aprovação." },
      { target: ["@list"], title: "Ficha do revendedor", body: "Saldo, pedidos, ajuste de saldo, bloqueio e redefinição de senha. Tudo num lugar só.", optional: true },
    ],
  },
  {
    id: "f-financeiro",
    role: "SUPPLIER",
    match: /^\/f\/financeiro$/,
    label: "Financeiro",
    badge: "Tesoureiro",
    href: "/f/financeiro",
    steps: [
      { target: ["@tabs"], title: "Visão, depósitos e carteiras", body: "Faturamento do período, depósitos para aprovar e saldo de cada revendedor." },
      { title: "Menos trabalho com PIX automático", body: "Com o PIX automático ligado, os depósitos entram aprovados sozinhos e aparecem aqui como Automático." },
    ],
  },
  {
    id: "f-minha-pagina",
    role: "SUPPLIER",
    match: /^\/f\/minha-pagina$/,
    label: "Minha página",
    badge: "Vitrine de ouro",
    href: "/f/minha-pagina",
    steps: [
      { target: ["@landing-mode"], title: "Qual página fica no ar", body: "Use a página montada aqui no editor ou suba a sua landing em HTML." },
      { target: ["@tabs"], title: "Deixe com a sua cara", body: "Textos, números, produtos em destaque, regras, depoimentos e perguntas frequentes." },
    ],
  },
  {
    id: "f-configuracoes",
    role: "SUPPLIER",
    match: /^\/f\/configuracoes$/,
    label: "Configurações",
    badge: "Engenheiro da loja",
    href: "/f/configuracoes",
    steps: [
      { target: ["@tabs"], title: "Tudo da sua loja", body: "Empresa, vitrine e marca, regras dos pedidos, PIX, domínio próprio, equipe e senha." },
      { title: "O segredo dos campeões", body: "Na aba PIX, conecte Mercado Pago ou 2RPay. O revendedor paga e o pedido é confirmado na hora, sem você conferir comprovante." },
    ],
  },

  /* ---------------- Revendedor ---------------- */
  {
    id: "r-welcome",
    role: "RESELLER",
    match: /^\/r$/,
    label: "Primeiro voo",
    badge: "Primeiro voo",
    href: "/r",
    welcome: true,
    steps: [
      { pose: "happy", title: "Oi! Eu sou o Korvo", body: "Vou te mostrar como anunciar, fazer pedidos e pagar. Cada passo lido vale XP e, no fim, você ganha sua primeira conquista. Vamos?" },
      { target: ["@stats"], title: "Seu saldo", body: "Os pedidos são pagos com o saldo da carteira. Sem saldo, o pedido espera. Toque para adicionar por PIX." },
      { target: nav("/r/catalogo"), title: "Catálogo", body: "Todos os produtos do fornecedor, com fotos, títulos e descrições prontos para você anunciar." },
      { target: nav("/r/meus-produtos"), title: "Meus produtos", body: "Marque com o coração o que você anuncia e acompanhe estoque e preço sem procurar." },
      { target: nav("/r/pedidos"), title: "Pedidos", body: "Vendeu? Faça o pedido com a etiqueta do marketplace e acompanhe até o envio." },
      { target: nav("/r/carteira"), title: "Carteira", body: "Adicione saldo por PIX. Pedidos que estavam esperando são pagos assim que o saldo entra." },
      { target: nav("/r/calculadora"), title: "Calculadora", body: "Descubra por quanto vender em cada marketplace já contando taxas e impostos. Nada de prejuízo!", optional: true },
      { target: nav("/r/devolucoes"), title: "Devoluções", body: "Solicite devoluções e acompanhe o estorno no saldo.", optional: true },
      { target: nav("/r/mensagens"), title: "Mensagens", body: "Fale direto com o fornecedor quando precisar.", optional: true },
      { target: ["@bell"], title: "Fique de olho no sino", body: "Eu aviso quando o pedido muda de etapa, quando o saldo entra e quando há novidades." },
      { target: ["@tour-btn"], title: "Me chame quando quiser", body: "Este botão abre o tour da tela em que você está. Cada tela tem uma conquista. Colecione todas!" },
    ],
  },
  {
    id: "r-catalogo",
    role: "RESELLER",
    match: /^\/r\/catalogo$/,
    label: "Catálogo",
    badge: "Caçador de produtos",
    href: "/r/catalogo",
    steps: [
      { target: ["@search"], title: "Busque e filtre", body: "Procure por nome ou escolha uma categoria." },
      { target: ["@list"], title: "Escolha um produto", body: "Toque em um produto para copiar textos, baixar fotos, calcular o preço e fazer o pedido.", optional: true },
    ],
  },
  {
    id: "r-produto",
    role: "RESELLER",
    match: /^\/r\/catalogo\/[\w-]+$/,
    label: "Página do produto",
    badge: "Anunciante pro",
    href: "/r/catalogo",
    steps: [
      { target: ["@rp-gallery"], title: "Fotos", body: "Baixe uma foto, todas em ZIP ou abra a pasta do fornecedor com todas as fotos." },
      { target: ["@rp-order"], title: "Vendeu? Peça aqui", body: "Faça o pedido deste produto. O coração salva em Meus produtos." },
      { target: ["@rp-variants"], title: "Variações", body: "Cores e tamanhos com o estoque de cada um. Confira antes de anunciar.", optional: true },
      { target: ["@rp-copy"], title: "Material para anunciar", body: "Copie título, descrição e ficha técnica com um toque e cole no marketplace." },
      { target: ["@rp-calc"], title: "Por quanto vender", body: "O preço mínimo em cada marketplace para bater a sua margem, já com as taxas." },
    ],
  },
  {
    id: "r-pedidos",
    role: "RESELLER",
    match: /^\/r\/pedidos$/,
    label: "Pedidos",
    badge: "Vendedor ágil",
    href: "/r/pedidos",
    steps: [
      { target: ["@page-actions"], title: "Novo pedido", body: "Vendeu no marketplace? Comece por aqui.", optional: true },
      { target: ["@tabs"], title: "Etapas", body: "Aguardando pagamento, em andamento e enviados. Toque para filtrar." },
      { target: ["@list"], title: "Seus pedidos", body: "Abra um pedido para ver o status, trocar a etiqueta ou pagar o que falta.", optional: true },
    ],
  },
  {
    id: "r-novo-pedido",
    role: "RESELLER",
    match: /^\/r\/pedidos\/novo$/,
    label: "Novo pedido",
    badge: "Pedido perfeito",
    href: "/r/pedidos/novo",
    steps: [
      { target: ["@of-products"], title: "O que você vendeu?", body: "Busque o produto e toque na variação. Ajuste a quantidade se precisar." },
      { target: ["@of-label"], title: "Etiqueta de envio", body: "Baixe no painel do marketplace e anexe aqui. Até 5 arquivos, que viram um PDF só." },
      { target: ["@of-submit"], title: "Enviar", body: "Com saldo, o pedido é pago e confirmado na hora. Sem saldo, ele espera até você adicionar." },
    ],
  },
  {
    id: "r-carteira",
    role: "RESELLER",
    match: /^\/r\/carteira$/,
    label: "Carteira",
    badge: "Cofre cheio",
    href: "/r/carteira",
    steps: [
      { target: ["@wallet"], title: "Adicionar saldo", body: "Toque em Adicionar saldo, escolha o valor e pague o PIX. Com PIX automático, o saldo entra na hora." },
      { title: "Mágica do saldo", body: "Assim que o saldo entra, os pedidos que estavam esperando são pagos sozinhos e seguem para separação." },
    ],
  },
];

export const TOUR_IDS = new Set(TOURS.map((t) => t.id));

export function tourFor(role: "SUPPLIER" | "RESELLER", pathname: string) {
  return TOURS.find((t) => t.role === role && t.match.test(pathname)) ?? null;
}

/** "id" = concluido; "id:skip" = pulado (nao conta conquista). */
export function tourStats(role: "SUPPLIER" | "RESELLER", seen: Iterable<string>) {
  const set = new Set(seen);
  const mine = TOURS.filter((t) => t.role === role);
  const done = mine.filter((t) => set.has(t.id));
  const xp = done.reduce((s, t) => s + t.steps.length * XP_PER_STEP + XP_COMPLETE_BONUS, 0);
  return { done: done.length, total: mine.length, xp, next: mine.filter((t) => !set.has(t.id) && !set.has(`${t.id}:skip`) && t.href) };
}
