// Script para Aula 4 - Inserindo Imagens

// Smooth scroll e navegação
document.addEventListener('DOMContentLoaded', function() {
    // Botão hero - scroll para TOC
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
            if (window.scrollY > 300) {
                scrollToTopBtn.classList.add('visible');
            } else {
                scrollToTopBtn.classList.remove('visible');
            }
        }
    });

    // Links internos - smooth scroll
    const links = document.querySelectorAll('a[href^="#"]');
    links.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href !== '#' && href !== '#toc-section') {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }
        });
    });
});

// Função para voltar ao topo
function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Lazy loading fallback para navegadores antigos
if (!('loading' in HTMLImageElement.prototype)) {
    // Usar Intersection Observer como fallback
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                    imageObserver.unobserve(img);
                }
            });
        });

        document.querySelectorAll('img[data-src]').forEach(img => {
            imageObserver.observe(img);
        });
    }
}

// Função para adicionar tooltips em imagens
function setupImageTooltips() {
    const images = document.querySelectorAll('img[title]');
    images.forEach(img => {
        img.addEventListener('mouseover', function() {
            console.log('Imagem: ' + this.alt);
        });
    });
}

// Executar ao carregar
document.addEventListener('DOMContentLoaded', setupImageTooltips);

// Analytics - rastrear imagens que carregaram
document.addEventListener('load', function() {
    const images = document.querySelectorAll('img');
    console.log('Total de imagens na página:', images.length);
}, true);

// Validação de imagens com erro
document.addEventListener('error', function(e) {
    if (e.target.tagName === 'IMG') {
        console.warn('Imagem não carregou:', e.target.src);
        e.target.style.opacity = '0.5';
    }
}, true);

// ===== BOTÃO COPIAR CÓDIGO E DEMOS INTERATIVAS =====
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('pre:has(> code.code-block)').forEach(pre => {
        pre.style.position = 'relative';
        const copyBtn = document.createElement('button');
        copyBtn.className = 'copy-code-btn';
        copyBtn.type = 'button';
        copyBtn.title = 'Copiar código';
        copyBtn.innerHTML = '<img src="../img/clone.png" alt="Copiar">';
        copyBtn.addEventListener('click', () => {
            navigator.clipboard.writeText(pre.innerText).then(() => {
                copyBtn.style.opacity = '0.5';
                setTimeout(() => { copyBtn.style.opacity = '1'; }, 2000);
            }).catch(() => alert('Erro ao copiar o código!'));
        });
        pre.appendChild(copyBtn);
    });

    setupFallbackImagens();
    setupAjudanteAlt();
    setupObjectFit();
    setupCalculadoraSrcset();
    setupSuporteFormatos();
    setupFiltros();
});

// IMAGEM RESERVA QUANDO O ARQUIVO NÃO CARREGA
function setupFallbackImagens() {
    document.querySelectorAll('img[data-fallback]').forEach(img => {
        const trocar = () => {
            img.style.opacity = '';
            img.src = img.dataset.fallback;
        };
        if (img.complete && img.naturalWidth === 0) {
            trocar();
        } else {
            img.addEventListener('error', trocar, { once: true });
        }
    });
}

// AJUDANTE DE ALT
function setupAjudanteAlt() {
    const resultado = document.getElementById('alt-result');
    if (!resultado) return;

    const respostas = {
        decorativa: 'alt="" (vazio). Ela não acrescenta informação, então o leitor de tela deve ignorá-la. Melhor ainda: se for puro enfeite, considere colocá-la no CSS como background-image.',
        funcional: 'Descreva a AÇÃO ou o DESTINO, não a aparência. Uma lupa em um botão de busca: alt="Buscar". O logo que leva ao início: alt="Página inicial da Loja X".',
        texto: 'Repita no alt exatamente o texto que aparece na imagem: alt="Black Friday: até 70% de desconto". Melhor ainda: escreva o texto em HTML e use a imagem só de fundo.',
        complexa: 'Resumo curto no alt (alt="Gráfico de vendas: alta de 30% em 2026") + descrição completa em texto visível, em um <figcaption> ou ligada com aria-describedby.',
        redundante: 'alt="" (vazio). Se a legenda ou o texto ao lado já diz tudo, repetir no alt faz o leitor de tela ler a mesma coisa duas vezes.',
        informativa: 'Uma frase curta descrevendo o que importa naquele contexto, sem "imagem de": alt="Cachorro caramelo dormindo no sofá".'
    };

    document.querySelectorAll('.alt-helper [data-alt]').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.alt-helper [data-alt]').forEach(b => b.classList.toggle('active', b === btn));
            resultado.textContent = '💡 ' + respostas[btn.dataset.alt];
        });
    });
}

// OBJECT-FIT
function setupObjectFit() {
    const img = document.getElementById('fit-img');
    const pos = document.getElementById('fit-pos');
    const posOut = document.getElementById('fit-pos-out');
    const desc = document.getElementById('fit-desc');
    if (!img || !pos || !posOut || !desc) return;

    const explicacoes = {
        fill: 'fill (padrão): estica para preencher a caixa toda e DEFORMA a imagem.',
        contain: 'contain: mostra a imagem inteira, sem cortar nem deformar. Sobram faixas vazias.',
        cover: 'cover: preenche a caixa toda sem deformar, CORTANDO o que sobra. O mais usado em miniaturas.',
        none: 'none: tamanho original, sem redimensionar. Pode cortar ou sobrar espaço.',
        'scale-down': 'scale-down: usa o menor resultado entre none e contain.'
    };
    let fit = 'cover';

    const aplicar = () => {
        img.style.objectFit = fit;
        img.style.objectPosition = `${pos.value}% 50%`;
        posOut.value = pos.value;
        desc.textContent = `img { object-fit: ${fit}; object-position: ${pos.value}% 50%; }\n→ ${explicacoes[fit]}`;
    };

    document.querySelectorAll('.fit-demo [data-fit]').forEach(btn => {
        btn.addEventListener('click', () => {
            fit = btn.dataset.fit;
            document.querySelectorAll('.fit-demo [data-fit]').forEach(b => b.classList.toggle('active', b === btn));
            aplicar();
        });
    });
    pos.addEventListener('input', aplicar);
    aplicar();
}

// CALCULADORA DE SRCSET
function setupCalculadoraSrcset() {
    const vw = document.getElementById('calc-vw');
    const vwOut = document.getElementById('calc-vw-out');
    const dpr = document.getElementById('calc-dpr');
    const resultado = document.getElementById('calc-result');
    const real = document.getElementById('calc-real');
    if (!vw || !vwOut || !dpr || !resultado) return;

    const arquivos = [400, 800, 1200, 1600];

    const calcular = () => {
        const largura = Number(vw.value);
        const densidade = Number(dpr.value);
        vwOut.value = largura;

        let slot;
        let regra;
        if (largura <= 600) { slot = largura; regra = '(max-width: 600px) 100vw'; }
        else if (largura <= 1200) { slot = largura / 2; regra = '(max-width: 1200px) 50vw'; }
        else { slot = 600; regra = '600px'; }

        const necessario = Math.round(slot * densidade);
        const escolhido = arquivos.find(w => w >= necessario) || arquivos[arquivos.length - 1];

        resultado.textContent =
            `1. Regra do sizes que vale: ${regra} → a imagem ocupa ${Math.round(slot)}px\n` +
            `2. ${Math.round(slot)}px × ${densidade} (DPR) = ${necessario}px de largura necessária\n` +
            `3. Menor arquivo que atende: praia-${escolhido}.jpg (${escolhido}w)` +
            (escolhido < necessario ? ' ⚠️ nenhum arquivo é grande o bastante; o maior será usado' : ' ✅');
    };

    vw.addEventListener('input', calcular);
    dpr.addEventListener('change', calcular);
    if (real) real.textContent = `${window.innerWidth}px de largura, DPR ${window.devicePixelRatio}`;
    calcular();
}

// SUPORTE A FORMATOS NO NAVEGADOR
function setupSuporteFormatos() {
    const saida = document.getElementById('format-support');
    if (!saida) return;

    const testes = {
        'WebP': 'data:image/webp;base64,UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA==',
        'AVIF': 'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAAB0AAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAIAAAACAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQ0MAAAAABNjb2xybmNseAACAAIAAYAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAACVtZGF0EgAKCBgANogQEAwgMg8f8D///8WfhwB8+ErK42A=',
        'SVG': 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/%3E',
        'PNG': 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
        'GIF': 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='
    };

    Object.entries(testes).forEach(([nome, src]) => {
        const item = document.createElement('div');
        item.className = 'format-item';
        item.textContent = `⏳ ${nome}`;
        saida.append(item);

        const img = new Image();
        img.onload = () => {
            const ok = img.width > 0;
            item.textContent = `${ok ? '✅' : '❌'} ${nome}`;
            item.classList.add(ok ? 'ok' : 'nao');
        };
        img.onerror = () => {
            item.textContent = `❌ ${nome}`;
            item.classList.add('nao');
        };
        img.src = src;
    });
}

// LABORATÓRIO DE FILTROS
function setupFiltros() {
    const img = document.getElementById('filter-img');
    const css = document.getElementById('filter-css');
    const raio = document.getElementById('filter-radius');
    if (!img || !css || !raio) return;

    const controles = document.querySelectorAll('.filter-controls [data-filter]');
    const padrao = { grayscale: 0, sepia: 0, blur: 0, brightness: 100, contrast: 100, 'hue-rotate': 0 };

    const aplicar = () => {
        const partes = [];
        controles.forEach(c => {
            document.querySelector(`.filter-controls [data-out="${c.dataset.filter}"]`).textContent = c.value;
            if (Number(c.value) !== padrao[c.dataset.filter]) {
                partes.push(`${c.dataset.filter}(${c.value}${c.dataset.unit})`);
            }
        });
        document.querySelector('.filter-controls [data-out="radius"]').textContent = raio.value;

        const filtro = partes.join(' ') || 'none';
        img.style.filter = filtro;
        img.style.borderRadius = `${raio.value}%`;
        css.textContent = `img {\n  filter: ${filtro};\n  border-radius: ${raio.value}%;\n}`;
    };

    controles.forEach(c => c.addEventListener('input', aplicar));
    raio.addEventListener('input', aplicar);
    aplicar();
}