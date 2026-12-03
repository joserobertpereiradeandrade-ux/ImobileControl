ImobiControl

Sistema web de gestão imobiliária desenvolvido como projeto acadêmico. O ImobiControl reúne a divulgação de imóveis e rotinas de contratos, pagamentos e chamados de manutenção em uma interface com permissões por perfil.

## Recursos

- Catálogo público com pesquisa e filtros de imóveis.
- Anúncios com detalhes, valores, características, contatos de WhatsApp e galeria de até cinco imagens.
- Cadastro e gerenciamento de imóveis, proprietários e corretores.
- Vínculo dos anúncios aos responsáveis, com preenchimento automático dos telefones cadastrados.
- Dashboard com informações filtradas conforme o perfil.
- Gestão de contratos de locação.
- Consulta de contratos e pagamentos pelo usuário comum.
- Pagamentos organizados por mês, com baixa manual e geração da parcela seguinte durante a vigência do contrato.
- Chamados de manutenção com descrição, status e confirmação do usuário e do proprietário.

## Perfis de acesso

| Perfil | Acesso principal |
| --- | --- |
| Administrador | Visualiza e gerencia as informações gerais do sistema, incluindo usuários, anúncios, contratos, pagamentos e chamados. |
| Proprietário | Gerencia seus imóveis, acompanha contratos e pagamentos vinculados e participa da resolução de chamados. |
| Corretor | Atua nos imóveis vinculados à sua conta e acompanha os contratos relacionados. Não gerencia proprietários ou corretores e não acessa chamados. |
| Usuário comum | Consulta os próprios contratos e pagamentos e abre chamados para imóveis alugados. |

Proprietários e corretores não podem editar anúncios que não estejam vinculados a eles. Um chamado só aparece como resolvido depois que usuário e proprietário confirmam que o reparo foi feito.

## Como executar

1. Baixe ou clone este repositório.
2. Mantenha os arquivos e a pasta `images/` juntos.
3. Abra `index.html` em um navegador atualizado.

O projeto usa HTML, CSS e JavaScript no navegador, sem processo de instalação de dependências. Os dados do protótipo ficam no armazenamento local do navegador; por isso, são locais ao dispositivo e ao navegador usados.

## Contas demonstrativas

- **Administrador:** `admin123@imobicontrol.com` — senha: `admin123`
- **Proprietário de demonstração:** `proprietaria.demo@imobicontrol.com` — senha: `demo123`
- **Corretor de demonstração:** `corretor.demo@imobicontrol.com` — senha: `demo123`

Os anúncios demonstrativos incluem um apartamento em Pinheiros, uma casa em Barueri e um studio próximo à Paulista. As imagens correspondentes ficam na pasta `images/`.

## Pagamentos

O sistema não realiza cobranças nem confirma pagamentos automaticamente. A baixa é manual e respeita as permissões do perfil. Ao registrar o pagamento de aluguel, o sistema pode criar a mensalidade do mês seguinte dentro do período do contrato.

## Estrutura do projeto

- `index.html`: estrutura da aplicação.
- `styles.css`: estilos e layout.
- `app.js`: interface, navegação e interações.
- `db.js`: dados locais, regras e operações do protótipo.
- `MANUAL.md`: instruções resumidas de uso.
- `images/`: imagens dos anúncios demonstrativos.

## Observação

Este projeto é um protótipo acadêmico. Os dados são armazenados localmente no navegador; não há servidor ou banco de dados compartilhado entre usuários.
