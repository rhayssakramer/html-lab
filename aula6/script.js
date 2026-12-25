// Script para Aula 6 - Trabalhando com Listas

document.addEventListener('DOMContentLoaded', function() {
    // Botão hero - scroll para o índice
    const btnHero = document.getElementById('btn-hero');
    if (btnHero) {
        btnHero.addEventListener('click', function() {
            const tocSection = document.querySelector('.toc-section');
            if (tocSection) {
                tocSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    }

    // Scroll to top button
    window.addEventListener('scroll', function() {
        const scrollToTopBtn = document.querySelector('.scroll-to-top');
        if (scrollToTopBtn) {
            scrollToTopBtn.classList.toggle('visible', window.scrollY > 300);
        }
    });

    // Links internos - smooth scroll
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href !== '#' && href !== '#toc-section') {
                const target = document.querySelector(href);
                if (target) {
                    e.preventDefault();
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }
        });
    });

    setupCopyButtons();
    setupOlLab();
    setupQuiz();
    setupListLab();
    setupTodo();
});

function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// BOTÃO COPIAR CÓDIGO
function setupCopyButtons() {
    document.querySelectorAll('pre > code.code-block').forEach(code => {
        const pre = code.parentElement;
        pre.style.position = 'relative';

        const copyBtn = document.createElement('button');
        copyBtn.className = 'copy-code-btn';
        copyBtn.type = 'button';
        copyBtn.title = 'Copiar código';
        copyBtn.innerHTML = '<img src="../img/clone.png" alt="Copiar">';

        copyBtn.addEventListener('click', () => {
            navigator.clipboard.writeText(code.innerText).then(() => {
                copyBtn.style.opacity = '0.5';
                setTimeout(() => { copyBtn.style.opacity = '1'; }, 2000);
            }).catch(() => alert('Erro ao copiar o código!'));
        });

        pre.appendChild(copyBtn);
    });
}

// LABORATÓRIO DO <ol>
function setupOlLab() {
    const type = document.getElementById('ol-type');
    const start = document.getElementById('ol-start');
    const reversed = document.getElementById('ol-reversed');
    const ol = document.getElementById('ol-demo');
    const code = document.getElementById('ol-code');
    if (!type || !start || !reversed || !ol || !code) return;

    const aplicar = () => {
        ol.type = type.value;
        ol.reversed = reversed.checked;
        if (start.value === '') {
            ol.removeAttribute('start');
        } else {
            ol.start = Number(start.value);
        }

        const attrs = [];
        if (type.value !== '1') attrs.push(`type="${type.value}"`);
        if (start.value !== '' && start.value !== '1') attrs.push(`start="${start.value}"`);
        if (reversed.checked) attrs.push('reversed');
        const itens = [...ol.children].map(li => `  <li>${li.textContent}</li>`).join('\n');
        code.textContent = `<ol${attrs.length ? ' ' + attrs.join(' ') : ''}>\n${itens}\n</ol>`;
    };

    [type, start, reversed].forEach(el => el.addEventListener('input', aplicar));
    reversed.addEventListener('change', aplicar);
    aplicar();
}

// QUIZ: QUAL LISTA USAR?
function setupQuiz() {
    const pergunta = document.getElementById('quiz-pergunta');
    const feedback = document.getElementById('quiz-feedback');
    const proxima = document.getElementById('quiz-proxima');
    const placar = document.getElementById('quiz-placar');
    const botoes = document.querySelectorAll('.quiz [data-resposta]');
    if (!pergunta || !feedback || !proxima || !placar) return;

    const perguntas = [
        ['Os passos para instalar um programa', 'ol', 'A ordem importa: pular um passo quebra a instalação.'],
        ['As redes sociais no rodapé do site', 'ul', 'Os links são equivalentes; a ordem não muda o sentido.'],
        ['A ficha técnica de um notebook (tela, memória, peso)', 'dl', 'São pares de nome e valor.'],
        ['O ranking dos 5 livros mais vendidos', 'ol', 'A posição é a própria informação.'],
        ['Um glossário de termos de programação', 'dl', 'Termo e definição: o uso clássico da dl.'],
        ['Os sabores de sorvete disponíveis', 'ul', 'Não existe uma ordem correta entre os sabores.'],
        ['O breadcrumb: Início › Loja › Camisetas', 'ol', 'É uma hierarquia em sequência; trocar a ordem quebra o caminho.'],
        ['As perguntas e respostas de um FAQ curto', 'dl', 'Pergunta no dt, resposta no dd.'],
        ['O menu principal de navegação', 'ul', 'Menus são listas de links equivalentes.'],
        ['A classificação de um campeonato', 'ol', 'A ordem é o que importa.']
    ];

    let atual = 0;
    let acertos = 0;
    let respondidas = 0;
    let respondeu = false;

    const mostrar = () => {
        respondeu = false;
        pergunta.textContent = `${atual + 1}/${perguntas.length}: ${perguntas[atual][0]}`;
        feedback.textContent = 'Escolha uma resposta 👆';
        botoes.forEach(b => b.classList.remove('certo', 'errado'));
        placar.textContent = respondidas ? `Placar: ${acertos} de ${respondidas}` : '';
    };

    botoes.forEach(btn => {
        btn.addEventListener('click', () => {
            if (respondeu) return;
            respondeu = true;
            respondidas++;
            const [, certa, motivo] = perguntas[atual];
            const acertou = btn.dataset.resposta === certa;
            if (acertou) acertos++;
            btn.classList.add(acertou ? 'certo' : 'errado');
            botoes.forEach(b => { if (b.dataset.resposta === certa) b.classList.add('certo'); });
            feedback.textContent = `${acertou ? '✅ Isso!' : `❌ A melhor é <${certa}>.`} ${motivo}`;
            placar.textContent = `Placar: ${acertos} de ${respondidas}`;
        });
    });

    proxima.addEventListener('click', () => {
        atual = (atual + 1) % perguntas.length;
        if (atual === 0) {
            acertos = 0;
            respondidas = 0;
        }
        mostrar();
    });

    mostrar();
}

// LABORATÓRIO DE CSS PARA LISTAS
function setupListLab() {
    const tipo = document.getElementById('lab-type');
    const pos = document.getElementById('lab-pos');
    const cor = document.getElementById('lab-color');
    const tam = document.getElementById('lab-size');
    const tamOut = document.getElementById('lab-size-out');
    const lista = document.getElementById('lab-list');
    const css = document.getElementById('lab-css');
    if (!tipo || !pos || !cor || !tam || !lista || !css) return;

    const aplicar = () => {
        lista.style.listStyleType = tipo.value;
        lista.style.listStylePosition = pos.value;
        lista.style.setProperty('--lab-cor', cor.value);
        lista.style.setProperty('--lab-tam', `${tam.value}em`);
        tamOut.textContent = tam.value;
        css.textContent =
            `ul {\n  list-style-type: ${tipo.value};\n  list-style-position: ${pos.value};\n}\n\n` +
            `li::marker {\n  color: ${cor.value};\n  font-size: ${tam.value}em;\n}`;
    };

    [tipo, pos, cor, tam].forEach(el => el.addEventListener('input', aplicar));
    aplicar();
}

// LISTA DE TAREFAS
function setupTodo() {
    const form = document.getElementById('todo-form');
    const input = document.getElementById('todo-input');
    const lista = document.getElementById('todo-list');
    const contador = document.getElementById('todo-count');
    const htmlOut = document.getElementById('todo-html');
    if (!form || !input || !lista || !contador || !htmlOut) return;

    const atualizar = () => {
        const n = lista.children.length;
        contador.textContent = n === 0 ? 'Nenhuma tarefa 🎉' : `${n} ${n === 1 ? 'tarefa' : 'tarefas'}`;
        const itens = [...lista.children].map(li => `  <li>${li.querySelector('span').textContent}</li>`).join('\n');
        htmlOut.textContent = `<ol>\n${itens}${itens ? '\n' : ''}</ol>`;
    };

    const criarItem = texto => {
        const li = document.createElement('li');
        const span = document.createElement('span');
        span.textContent = texto;
        const remover = document.createElement('button');
        remover.type = 'button';
        remover.className = 'todo-remove';
        remover.textContent = '✕';
        remover.setAttribute('aria-label', `Remover ${texto}`);
        li.append(span, remover);
        return li;
    };

    form.addEventListener('submit', e => {
        e.preventDefault();
        const texto = input.value.trim();
        if (!texto) return;
        lista.append(criarItem(texto));
        input.value = '';
        input.focus();
        atualizar();
    });

    lista.addEventListener('click', e => {
        const botao = e.target.closest('.todo-remove');
        if (!botao) return;
        botao.closest('li').remove();
        input.focus();
        atualizar();
    });

    atualizar();
}