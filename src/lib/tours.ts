/**
 * Roteiros do tour guiado.
 * target: lista de seletores; usa o primeiro que estiver visivel na tela.
 * "@x" e atalho para [data-tour="x"]. Sem alvo, o passo aparece centralizado.
 * optional: se nenhum alvo estiver visivel, o passo e pulado.
 */
export type TourStep = { target?: string[]; title: string; body: string; optional?: boolean };
export type Tour = { id: string; role: "SUPPLIER" | "RESELLER"; match: RegExp; label: string; welcome?: boolean; steps: TourStep[] };

const nav = (href: string) => [`@nav:${href}`, "@nav:more"];

export const TOURS: Tour[] = [
  /* ---------------- Fornecedor ---------------- */
  {
    id: "f-welcome",
    role: "SUPPLIER",
    match: /^\/f$/,
    label: "Visão geral do painel",
    welcome: true,
    steps: [
      { title: "Bem-vindo ao seu painel", body: "Em 1 minuto mostramos onde fica cada coisa. Você pode pular e rever este tour quando quiser pelo botão Tour, no topo." },
      { target: ["@checklist"], title: "Primeiros passos", body: "Siga esta lista para deixar a loja pronta: produtos, PIX, sua página e o primeiro revendedor.", optional: true },
      { target: ["@stats"], title: "Seus números", body: "Faturamento do dia e do mês, lucro estimado e ticket médio, atualizados a cada pedido." },
      { target: nav("/f/produtos"), title: "Produtos", body: "Cadastre produtos com fotos (do aparelho, de link ou do Google Drive), variações, estoque e preços. É o que seus revendedores vão anunciar." },
      { target: ["@nav:/f/importados"], title: "Importados", body: "Com a extensão, você copia anúncios do Mercado Livre, Shopee, TikTok e Temu e cadastra com um clique.", optional: true },
      { target: nav("/f/pedidos"), title: "Pedidos", body: "Os pedidos dos revendedores chegam aqui com a etiqueta do marketplace. Imprima o cupom com código de barras e acompanhe cada etapa." },
      { target: nav("/f/bipagem"), title: "Bipagem", body: "Bipe o código do cupom com o leitor ou a câmera do celular para mudar o status: separando, embalado, enviado." },
      { target: nav("/f/revendedores"), title: "Revendedores", body: "Aprove cadastros, veja saldo e pedidos de cada um, redefina senhas e copie o link de cadastro para divulgar." },
      { target: nav("/f/minha-pagina"), title: "Minha página", body: "A página de cadastro que seus futuros revendedores veem. Edite tudo ou envie o seu próprio HTML." },
      { target: nav("/f/financeiro"), title: "Financeiro", body: "Depósitos recebidos, saldo em carteiras e faturamento por período." },
      { target: nav("/f/configuracoes"), title: "Configurações", body: "Dados da loja, regras, PIX com confirmação automática (Mercado Pago ou 2RPay), domínio próprio e equipe." },
      { target: ["@bell"], title: "Notificações", body: "Avisamos aqui quando chega pedido, depósito, mensagem ou devolução." },
      { target: ["@tour-btn"], title: "Precisa rever?", body: "Toque em Tour em qualquer tela importante para ver a explicação daquela tela." },
    ],
  },
  {
    id: "f-produtos",
    role: "SUPPLIER",
    match: /^\/f\/produtos$/,
    label: "Produtos",
    steps: [
      { target: ["@page-actions"], title: "Novo produto", body: "Cadastre um produto do zero ou importe vários de uma vez por planilha." },
      { target: ["@search"], title: "Busca", body: "Ache qualquer produto por nome, SKU ou código de barras." },
      { target: ["@list"], title: "Seus produtos", body: "Toque em um produto para editar fotos, preços, variações e estoque." },
      { target: ['[data-tour="row-menu"] button'], title: "Mais opções", body: "No menu de 3 pontinhos você duplica, pausa, ativa ou exclui o produto.", optional: true },
    ],
  },
  {
    id: "f-produto-form",
    role: "SUPPLIER",
    match: /^\/f\/produtos\/(novo|(?!importar)[\w-]+)$/,
    label: "Cadastro de produto",
    steps: [
      { target: ["@pf-basic"], title: "Informações básicas", body: "Nome, SKU, marca e categoria. O nome é o que o revendedor vê no catálogo." },
      { target: ["@pf-photos"], title: "Fotos", body: "Envie do computador ou celular, cole links (inclusive do Google Drive) e informe a pasta com todas as fotos para o botão Baixar todas." },
      { target: ["@pf-texts"], title: "Títulos e descrição", body: "Textos prontos que o revendedor copia com um toque para anunciar." },
      { target: ["@pf-variants"], title: "Variações e estoque", body: "Cor, tamanho e outras opções, cada uma com SKU e estoque próprios." },
      { target: ["@pf-prices"], title: "Preços", body: "Preço para o revendedor, venda sugerida e seu custo (só você vê) para calcular a margem." },
      { target: ["@pf-publish"], title: "Publicação", body: "Ative para aparecer no catálogo dos revendedores. Destaques aparecem primeiro." },
      { target: ["@save-bar"], title: "Salvar", body: "Nada vai ao ar até você salvar." },
    ],
  },
  {
    id: "f-pedidos",
    role: "SUPPLIER",
    match: /^\/f\/pedidos$/,
    label: "Pedidos",
    steps: [
      { target: ["@tabs"], title: "Etapas", body: "Filtre por etapa: aguardando pagamento, confirmado, separando, embalado, enviado.", optional: true },
      { target: ["@search"], title: "Busca e filtros", body: "Procure pelo número do pedido, cliente ou revendedor." },
      { target: ["@page-actions"], title: "Imprimir em lote", body: "Imprima os cupons com código de barras e as etiquetas de vários pedidos de uma vez.", optional: true },
      { target: ["@list"], title: "Pedidos", body: "Abra um pedido para ver itens, etiqueta, observações e mudar o status." },
    ],
  },
  {
    id: "f-bipagem",
    role: "SUPPLIER",
    match: /^\/f\/bipagem$/,
    label: "Bipagem",
    steps: [
      { target: ["@scan-status"], title: "Escolha a etapa", body: "Defina para qual status o pedido vai ao ser bipado." },
      { target: ["@scan-input"], title: "Bipe o cupom", body: "Use o leitor de código de barras, digite o número ou use a câmera do celular. O revendedor vê a mudança na hora." },
    ],
  },
  {
    id: "f-revendedores",
    role: "SUPPLIER",
    match: /^\/f\/revendedores$/,
    label: "Revendedores",
    steps: [
      { target: ["@signup-link"], title: "Link de cadastro", body: "Copie e envie no WhatsApp. Ele abre a sua página de revenda com o formulário de cadastro." },
      { target: ["@page-actions"], title: "Cadastrar manualmente", body: "Crie o acesso de um revendedor você mesmo, se preferir." },
      { target: ["@tabs"], title: "Aprovações", body: "Novos cadastros aparecem em Aguardando aprovação." },
      { target: ["@list"], title: "Ficha do revendedor", body: "Abra para ver saldo, pedidos, ajustar saldo, bloquear ou redefinir a senha.", optional: true },
    ],
  },
  {
    id: "f-financeiro",
    role: "SUPPLIER",
    match: /^\/f\/financeiro$/,
    label: "Financeiro",
    steps: [
      { target: ["@tabs"], title: "Visão, depósitos e carteiras", body: "Acompanhe o faturamento, aprove depósitos manuais e veja o saldo de cada revendedor." },
      { title: "Com PIX automático", body: "Se você ligar o pagamento automático em Configurações, os depósitos entram aprovados sozinhos e aparecem aqui como Automático." },
    ],
  },
  {
    id: "f-minha-pagina",
    role: "SUPPLIER",
    match: /^\/f\/minha-pagina$/,
    label: "Minha página",
    steps: [
      { target: ["@landing-mode"], title: "Qual página fica no ar", body: "Use a página montada no editor ou envie a sua landing em HTML." },
      { target: ["@tabs"], title: "Editar", body: "Edite textos, números, produtos em destaque, regras, depoimentos e perguntas frequentes." },
    ],
  },
  {
    id: "f-configuracoes",
    role: "SUPPLIER",
    match: /^\/f\/configuracoes$/,
    label: "Configurações",
    steps: [
      { target: ["@tabs"], title: "Tudo da sua loja", body: "Dados da empresa, vitrine e marca, regras dos pedidos, PIX, domínio próprio, equipe e senha." },
      { title: "PIX automático", body: "Na aba PIX, conecte Mercado Pago ou 2RPay: o revendedor paga e o pedido é confirmado na hora, sem você aprovar comprovante." },
    ],
  },

  /* ---------------- Revendedor ---------------- */
  {
    id: "r-welcome",
    role: "RESELLER",
    match: /^\/r$/,
    label: "Visão geral do portal",
    welcome: true,
    steps: [
      { title: "Bem-vindo ao portal do revendedor", body: "Veja em 1 minuto como anunciar, fazer pedidos e pagar. Você pode rever este tour pelo botão Tour, no topo." },
      { target: ["@stats"], title: "Seu saldo", body: "Os pedidos são pagos com o saldo da carteira. Toque para adicionar saldo por PIX." },
      { target: nav("/r/catalogo"), title: "Catálogo", body: "Todos os produtos do fornecedor, com fotos, títulos e descrições prontos para anunciar." },
      { target: nav("/r/meus-produtos"), title: "Meus produtos", body: "Marque com o coração os produtos que você anuncia para acompanhar estoque e preço." },
      { target: nav("/r/pedidos"), title: "Pedidos", body: "Vendeu? Faça o pedido com a etiqueta do marketplace e acompanhe até o envio." },
      { target: nav("/r/carteira"), title: "Carteira", body: "Adicione saldo por PIX. Pedidos que estavam aguardando pagamento são pagos assim que o saldo entra." },
      { target: nav("/r/calculadora"), title: "Calculadora", body: "Descubra por quanto vender em cada marketplace já contando taxas e impostos.", optional: true },
      { target: nav("/r/devolucoes"), title: "Devoluções", body: "Solicite devoluções e acompanhe o estorno no saldo.", optional: true },
      { target: nav("/r/mensagens"), title: "Mensagens", body: "Fale direto com o fornecedor.", optional: true },
      { target: ["@bell"], title: "Notificações", body: "Avisamos quando o pedido muda de etapa, quando o saldo entra e quando há novidades." },
      { target: ["@tour-btn"], title: "Precisa rever?", body: "Toque em Tour em qualquer tela importante para ver a explicação daquela tela." },
    ],
  },
  {
    id: "r-catalogo",
    role: "RESELLER",
    match: /^\/r\/catalogo$/,
    label: "Catálogo",
    steps: [
      { target: ["@search"], title: "Buscar e filtrar", body: "Procure por nome ou filtre por categoria." },
      { target: ["@list"], title: "Produtos", body: "Toque em um produto para copiar os textos, baixar as fotos, calcular o preço e fazer o pedido.", optional: true },
    ],
  },
  {
    id: "r-produto",
    role: "RESELLER",
    match: /^\/r\/catalogo\/[\w-]+$/,
    label: "Página do produto",
    steps: [
      { target: ["@rp-gallery"], title: "Fotos", body: "Baixe uma foto, todas em ZIP ou abra a pasta do fornecedor com todas as fotos." },
      { target: ["@rp-order"], title: "Fazer pedido", body: "Vendeu este produto? Faça o pedido daqui. Use o coração para salvar em Meus produtos." },
      { target: ["@rp-variants"], title: "Variações", body: "Resumo das cores e tamanhos com o estoque de cada um.", optional: true },
      { target: ["@rp-copy"], title: "Material para anunciar", body: "Copie título, descrição e ficha técnica com um toque e cole no marketplace." },
      { target: ["@rp-calc"], title: "Por quanto vender", body: "Preço mínimo em cada marketplace para atingir a sua margem, já com as taxas." },
    ],
  },
  {
    id: "r-pedidos",
    role: "RESELLER",
    match: /^\/r\/pedidos$/,
    label: "Pedidos",
    steps: [
      { target: ["@page-actions"], title: "Novo pedido", body: "Vendeu no marketplace? Comece por aqui.", optional: true },
      { target: ["@tabs"], title: "Etapas", body: "Veja os pedidos aguardando pagamento, em andamento e enviados." },
      { target: ["@list"], title: "Seus pedidos", body: "Abra um pedido para ver o status, trocar a etiqueta ou pagar o que falta.", optional: true },
    ],
  },
  {
    id: "r-novo-pedido",
    role: "RESELLER",
    match: /^\/r\/pedidos\/novo$/,
    label: "Novo pedido",
    steps: [
      { target: ["@of-products"], title: "Produtos", body: "Busque o produto vendido e toque na variação. Ajuste a quantidade se precisar." },
      { target: ["@of-label"], title: "Etiqueta de envio", body: "Baixe a etiqueta no painel do marketplace e anexe aqui. Até 5 arquivos, que viram um PDF só." },
      { target: ["@of-submit"], title: "Enviar", body: "Se o saldo cobrir, o pedido é pago e confirmado na hora. Se faltar, ele aguarda até você adicionar saldo." },
    ],
  },
  {
    id: "r-carteira",
    role: "RESELLER",
    match: /^\/r\/carteira$/,
    label: "Carteira",
    steps: [
      { target: ["@wallet"], title: "Adicionar saldo", body: "Toque em Adicionar saldo, escolha o valor e pague o PIX. Quando o fornecedor usa PIX automático, o saldo entra na hora." },
      { title: "Pedidos aguardando", body: "Assim que o saldo entra, os pedidos que estavam aguardando pagamento são pagos sozinhos e seguem para separação." },
    ],
  },
];

export const TOUR_IDS = new Set(TOURS.map((t) => t.id));

export function tourFor(role: "SUPPLIER" | "RESELLER", pathname: string) {
  return TOURS.find((t) => t.role === role && t.match.test(pathname)) ?? null;
}
