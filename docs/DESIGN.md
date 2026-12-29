# Soft Glass UI · Guia de reprodução

[Reel de Mr Naimur (@naimurrahman008)](https://www.instagram.com/reel/DhfyAH_R-Og/) · 35,71 segundos

O vídeo percorre uma prancha de componentes. A câmera alterna entre o conjunto e os detalhes, com várias interações simultâneas. A reprodução oferece exploração livre e uma visita guiada de 35 segundos. O botão **4K** inicia a visita. **Esc** ou **×** encerra. Os rótulos em inglês preservam o texto da referência.

## Composição e adaptação

| Largura em CSS | Composição adotada | Prioridade |
| --- | --- | --- |
| 1.040 px ou mais | Três colunas iguais, com espaço de 5% entre elas e largura máxima de 1.220 px | Ferramentas e controles à esquerda, dados e galeria no centro, telefone e calendário à direita |
| 700 a 1.039 px | Duas colunas, seguidas pelo celular e seus painéis adjacentes | Preservar a escala dos alvos de toque e a ordem dos grupos |
| Até 699 px | Uma coluna de até 392 px | Controles, telefone, campo, galeria, acordeão e navegação aparecem primeiro |

O Reel mostra o conjunto em um quadro vertical de três colunas. Os pontos de quebra e a ordem de leitura para telas menores são decisões da implementação. No passeio guiado a câmera volta à composição original para manter a relação entre os elementos.

## Linguagem visual

| Elemento | Construção |
| --- | --- |
| Superfície | Cinza-prata azulado sobre gradiente claro, com luz difusa no alto à esquerda e sombra azul-acinzentada embaixo à direita. |
| Relevo | Sombra externa e brilho de borda nos botões. O par de sombras se inverte dentro de trilhos, campos e seletores rebaixados. |
| Estado ativo | Gradiente de azul claro a cobalto, com centro em `#0869E8`, brilho superior e ícone branco. |
| Texto | DM Sans local em pesos variáveis. Títulos e valores usam `#171E32`. Metadados usam `#616C81`. |
| Vidro | Cor translúcida, bordas claras e desfoque do conteúdo de fundo. A barra sobre o mar mantém a imagem visível durante o movimento. |
| Movimento | Transições com leve ultrapassagem e acomodação. A curva base é `cubic-bezier(.2,.86,.24,1.22)`. As durações e curvas CSS aproximam o movimento da referência. |
| Acessibilidade | Foco visível, nomes para botões de ícone, setas na galeria e duração reduzida quando o sistema solicita menos movimento. |

## Sequência observada

| Tempo aproximado no Reel | Cena | Como experimentar |
| --- | --- | --- |
| 0–7 s | Recorte inicial e abertura para a grade | Use **4K** para ver o conjunto e as aproximações. A visita começa na visão geral. |
| 7–13 s | Central de controle | Toque nos quatro botões circulares. Arraste brilho e volume. Use **Publish**, o contador, o sino, o interruptor, **Glass tint** e a paginação. |
| 13–19 s | Ilha dinâmica | Toque na cápsula preta para abrir o player e na capa para recolher. Toque no papel de parede ou no ícone de mensagens, digite “Set a timer for 10 minutes” e confirme. Toque na bolha numérica para ver ou cancelar o contador. |
| 19–23 s | Botão lateral | Pressione a lateral esquerda do telefone para alternar entre som e silêncio no simulador. |
| 23–30 s | Campo, galeria e perguntas | Toque no campo para ativar o contorno luminoso. Deslize entre orquídeas, montanhas e onda. Abra outra pergunta para acompanhar o fechamento da anterior. |
| 30–34 s | Navegação sobre a água | Selecione Home, Saved, Trips ou Alerts. Abra a lupa, procure “blue waves” e confirme. A busca local leva à foto correspondente. |
| 34–35,71 s | Retorno aos controles | A visita retorna à grade e libera os controles para uso manual. |

## Inventário complementar

| Grupo | Componentes e comportamento |
| --- | --- |
| Ferramentas | Barra vertical, indicador de armazenamento, profundidade de sombra, luz interna e controle de intensidade. |
| Pessoas e números | Avatares com identificação, membros adicionais, caixa de seleção, contagem regressiva, alternância de preço e lista ordenável por atualização. |
| Formulário | Seis campos com avanço de foco e colagem, etapas, seletor de visualização, progresso simulado, e-mail, ações de salvar e cancelar, etiquetas removíveis. |
| Arquivos | Seleção ou arraste de imagens PNG, JPG e WebP de até 20 MB cada. A galeria apresenta até oito arquivos locais além das três imagens da demonstração. |
| Utilitários | Copiar comando, pilha de fotos, curtida, ajustes de contraste e luz, aviso de tema e seleção de tamanho. |
| Telefone | Relógio ilustrativo, clima de exemplo, agenda, atalhos, dock, música sintetizada no navegador, temporizador por texto e modo silencioso simulado. |
| Colaboração | Calendário navegável sincronizado com o cartão do telefone, painel retrátil, pessoas e permissões de exemplo, menu de ações locais. |

## Limites de fidelidade e integração

O navegador reproduz as interações visíveis. O vídeo não fornece as fontes, imagens, áudio, código ou parâmetros completos dos componentes. A galeria foi recriada, o papel de parede foi desenhado em SVG, os ícones são Lucide e os [avatares de exemplo](https://www.karrierefoto.ai/images/bg.png) são substitutos. Para distribuição pública, substitua os avatares por retratos com direitos de uso confirmados.

O player usa áudio sintetizado. O temporizador interpreta números em minutos de 1 a 99, sem captura de voz. O código de seis dígitos apenas verifica o preenchimento. Ações de publicação, envio de arquivos e convite são demonstrações locais. Nenhuma altera o aparelho ou envia mensagens. O e-mail e as etiquetas podem ficar no armazenamento local ao salvar. Não use informações confidenciais na demonstração.

A implementação usa HTML, CSS e JavaScript sem dependências remotas em tempo de execução. Os arquivos de estilo separam aparência e regras responsivas. O roteiro de câmera usa os próprios componentes da página. Os testes ocorreram em navegador de desktop e em larguras simuladas de 320, 390 e 820 px. Não houve teste em aparelho físico.
