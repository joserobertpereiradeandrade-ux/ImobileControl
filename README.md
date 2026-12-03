# ImobiControl

Protótipo de gestão imobiliária para uso acadêmico. Abra `index.html` em um navegador; os dados ficam salvos localmente no navegador.

## Pagamentos

O administrador e os corretores podem filtrar os pagamentos por mês e registrar manualmente a baixa de uma mensalidade. Ao confirmar o pagamento de um aluguel, o sistema cria a mensalidade pendente do mês seguinte, respeitando a vigência do contrato. O proprietário pode consultar os pagamentos dos próprios imóveis, e o inquilino pode consultar as mensalidades vinculadas ao e-mail da sua conta em **Meus Pagamentos**.

O protótipo não processa pagamentos nem confirma recebimentos automaticamente. A validação é manual pelo administrador ou corretor.

## Chamados

Usuários comuns com contrato ativo podem abrir chamados de reparo por imóvel, selecionar um tipo e descrever o problema. O proprietário vinculado acompanha os chamados. Cada lado confirma quando o reparo foi feito; o status muda para **Resolvido** somente depois das duas confirmações. Corretores não têm acesso à seção.
