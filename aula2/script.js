// SMOOTH SCROLL PARA LINKS INTERNOS
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// HEADER SHADOW ON SCROLL
const header = document.querySelector('.header');
window.addEventListener('scroll', () => {
    if (window.scrollY > 10) {
        header.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.1)';
    } else {
        header.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.05)';
    }
});

// SCROLL TO TOP BUTTON
const scrollToTopBtn = document.getElementById('scrollToTop');
window.addEventListener('scroll', () => {
    if (window.scrollY > 300) {
        scrollToTopBtn.classList.add('visible');
    } else {
        scrollToTopBtn.classList.remove('visible');
    }
});

scrollToTopBtn.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
});

// LOG DE INICIALIZAÇÃO
console.log('Aula 2 - Formatando Textos carregada com sucesso! 🚀');

// HIGHLIGHT ACTIVE TOC LINK
window.addEventListener('scroll', () => {
    const sections = document.querySelectorAll('.content-section');
    const tocLinks = document.querySelectorAll('.toc-list a');
    
    let currentSection = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        if (window.scrollY >= sectionTop - 150) {
            currentSection = section.getAttribute('id');
        }
    });
    
    tocLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${currentSection}`) {
            link.classList.add('active');
        }
    });
});

// BOTÃO COPIAR CÓDIGO
document.addEventListener('DOMContentLoaded', function() {
    const codeBlocks = document.querySelectorAll('pre:has(> code.code-block)');
    
    codeBlocks.forEach((pre) => {
        // Criar container relativo
        pre.style.position = 'relative';
        
        // Criar botão de copiar
        const copyBtn = document.createElement('button');
        copyBtn.className = 'copy-code-btn';
        copyBtn.innerHTML = '<img src="../img/clone.png" alt="Copiar">';
        copyBtn.type = 'button';
        copyBtn.title = 'Copiar código';
        
        // Adicionar evento de clique
        copyBtn.addEventListener('click', function() {
            const code = pre.innerText;
            navigator.clipboard.writeText(code).then(() => {
                // Mudar opacidade para indicar sucesso
                const originalImg = copyBtn.innerHTML;
                copyBtn.style.opacity = '0.5';
                
                // Voltar ao normal após 2 segundos
                setTimeout(() => {
                    copyBtn.style.opacity = '1';
                }, 2000);
                
                // Voltar ao normal após 2 segundos
                setTimeout(() => {
                    copyBtn.style.opacity = '1';
                }, 2000);
            }).catch(() => {
                alert('Erro ao copiar o código!');
            });
        });
        
        // Adicionar botão ao pre
        pre.appendChild(copyBtn);
    });
});


// ===== DEMOS INTERATIVAS: FORMATANDO TEXTOS =====
document.addEventListener('DOMContentLoaded', () => {
    setupSumario();
    setupTipografia();
    setupQuebras();
});

// GERADOR DE SUMÁRIO (outline dos títulos)
function setupSumario() {
    const input = document.getElementById('outline-input');
    const output = document.getElementById('outline-output');
    if (!input || !output) return;

    const gerar = () => {
        const doc = new DOMParser().parseFromString(input.value, 'text/html');
        const titulos = [...doc.querySelectorAll('h1, h2, h3, h4, h5, h6')];
        output.innerHTML = '';

        if (!titulos.length) {
            output.textContent = 'Nenhum título encontrado. Escreva tags de <h1> a <h6>.';
            return;
        }

        const lista = document.createElement('ol');
        const avisos = [];
        let anterior = 0;
        let qtdH1 = 0;

        titulos.forEach(t => {
            const nivel = Number(t.tagName[1]);
            if (nivel === 1) qtdH1++;

            const li = document.createElement('li');
            const tag = document.createElement('span');
            tag.className = 'nivel';
            tag.textContent = `${'    '.repeat(nivel - 1)}h${nivel} `;
            li.append(tag, document.createTextNode(t.textContent.trim() || '(título vazio)'));

            if (anterior && nivel > anterior + 1) {
                const aviso = document.createElement('span');
                aviso.className = 'aviso';
                aviso.textContent = `  ⚠️ pulou de h${anterior} para h${nivel}`;
                li.append(aviso);
                avisos.push(`Nível pulado antes de "${t.textContent.trim()}"`);
            }
            if (!t.textContent.trim()) avisos.push('Existe um título vazio');

            lista.append(li);
            anterior = nivel;
        });

        if (qtdH1 === 0) avisos.push('Nenhum <h1>: a página precisa de um título principal');
        if (qtdH1 > 1) avisos.push(`${qtdH1} <h1> encontrados: use apenas um por página`);
        if (titulos[0] && titulos[0].tagName !== 'H1') avisos.push('O primeiro título deveria ser um <h1>');

        const resumo = document.createElement('p');
        resumo.className = avisos.length ? 'aviso' : 'ok';
        resumo.style.margin = '0.75rem 0 0';
        resumo.textContent = avisos.length
            ? '⚠️ ' + avisos.join(' · ')
            : '✅ Hierarquia perfeita!';

        output.append(lista, resumo);
    };

    input.addEventListener('input', gerar);
    gerar();
}

// LABORATÓRIO TIPOGRÁFICO
function setupTipografia() {
    const amostra = document.getElementById('type-sample');
    const cssOut = document.getElementById('type-css');
    if (!amostra || !cssOut) return;

    const campos = document.querySelectorAll('.type-controls [data-prop]');
    const valor = prop => document.querySelector(`.type-controls [data-prop="${prop}"]`).value;

    const aplicar = () => {
        const estilos = {
            'font-family': valor('family'),
            'font-size': `${valor('size')}px`,
            'line-height': valor('line'),
            'letter-spacing': `${valor('spacing')}px`,
            'font-weight': valor('weight'),
            'text-align': valor('align'),
            'text-transform': valor('transform'),
            'color': valor('color')
        };

        Object.entries(estilos).forEach(([prop, v]) => amostra.style.setProperty(prop, v));
        document.querySelectorAll('.type-controls output[data-for]').forEach(out => {
            out.textContent = valor(out.dataset.for);
        });

        cssOut.textContent = 'p {\n' + Object.entries(estilos).map(([p, v]) => `  ${p}: ${v};`).join('\n') + '\n}';
    };

    campos.forEach(c => c.addEventListener('input', aplicar));
    aplicar();
}

// RÉGUA DE QUEBRAS DE LINHA
function setupQuebras() {
    const range = document.getElementById('wrap-range');
    const caixa = document.getElementById('wrap-demo');
    const out = document.getElementById('wrap-out');
    if (!range || !caixa || !out) return;

    const aplicar = () => {
        caixa.style.width = `${range.value}%`;
        out.value = range.value;
    };
    range.addEventListener('input', aplicar);
    aplicar();
}