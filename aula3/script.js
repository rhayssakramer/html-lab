// SMOOTH SCROLL PARA LINKS INTERNOS
// Links dentro de [data-native-anchor] usam a navegação nativa para a demo de :target funcionar
document.addEventListener('click', function (e) {
    const anchor = e.target.closest('a[href^="#"]');
    if (!anchor || anchor.closest('[data-native-anchor]')) return;

    const href = anchor.getAttribute('href');
    if (href === '#' || href === '#top') {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
    }

    const target = document.getElementById(decodeURIComponent(href.slice(1)));
    if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (target.tabIndex >= 0 || target.hasAttribute('tabindex')) {
            target.focus({ preventScroll: true });
        }
    }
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

// LOG DE INICIALIZAÇÃO
console.log('Aula 3 - Navegação com Links carregada com sucesso! 🚀');

// BOTÃO COPIAR CÓDIGO
document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('pre:has(> code.code-block)').forEach((pre) => {
        pre.style.position = 'relative';

        const copyBtn = document.createElement('button');
        copyBtn.className = 'copy-code-btn';
        copyBtn.innerHTML = '<img src="../img/clone.png" alt="Copiar">';
        copyBtn.type = 'button';
        copyBtn.title = 'Copiar código';

        copyBtn.addEventListener('click', function() {
            navigator.clipboard.writeText(pre.innerText).then(() => {
                copyBtn.style.opacity = '0.5';
                setTimeout(() => {
                    copyBtn.style.opacity = '1';
                }, 2000);
            }).catch(() => {
                alert('Erro ao copiar o código!');
            });
        });

        pre.appendChild(copyBtn);
    });

    setupDissecadorUrl();
    setupSimuladorCaminhos();
    setupGeradorMailto();
    setupDownloadBlob();
});

// DISSECADOR DE URL
function setupDissecadorUrl() {
    const input = document.getElementById('url-input');
    const output = document.getElementById('url-output');
    if (!input || !output) return;

    const dissecar = () => {
        output.innerHTML = '';
        let url;
        try {
            url = new URL(input.value.trim());
        } catch (e) {
            const p = document.createElement('p');
            p.className = 'demo-erro';
            p.textContent = '⚠️ URL inválida. Lembre de começar com o protocolo, como https://';
            output.append(p);
            return;
        }

        const partes = [
            ['Protocolo', url.protocol],
            ['Domínio', url.hostname],
            ['Porta', url.port || `(padrão${url.protocol === 'https:' ? ': 443' : url.protocol === 'http:' ? ': 80' : ''})`],
            ['Caminho', url.pathname],
            ['Query string', url.search || '(nenhuma)'],
            ['Fragmento', url.hash || '(nenhum)']
        ];
        url.searchParams.forEach((valor, chave) => partes.push([`  ↳ parâmetro "${chave}"`, valor]));

        const table = document.createElement('table');
        table.className = 'content-table';
        partes.forEach(([nome, valor]) => {
            const tr = table.insertRow();
            tr.insertCell().textContent = nome;
            const code = document.createElement('code');
            code.textContent = valor;
            tr.insertCell().append(code);
        });
        output.append(table);
    };

    input.addEventListener('input', dissecar);
    dissecar();
}

// SIMULADOR DE CAMINHOS RELATIVOS
function setupSimuladorCaminhos() {
    const base = document.getElementById('path-base');
    const href = document.getElementById('path-href');
    const output = document.getElementById('path-output');
    if (!base || !href || !output) return;

    const existentes = ['/index.html', '/contato.html', '/blog/index.html', '/blog/post-1.html', '/blog/2026/natal.html', '/img/logo.png'];

    const resolver = () => {
        const origem = 'https://meu-site.com';
        let destino;
        try {
            destino = new URL(href.value, origem + base.value);
        } catch (e) {
            output.textContent = '⚠️ Caminho inválido';
            return;
        }

        let caminho = destino.pathname;
        if (destino.origin !== origem) {
            output.textContent = `🌐 Link externo: ${destino.href}`;
            return;
        }
        if (caminho.endsWith('/')) caminho += 'index.html';

        const existe = existentes.includes(caminho);
        const extra = destino.hash ? ` (rolando até ${destino.hash})` : '';
        output.textContent = `${existe ? '✅' : '❌ 404:'} O navegador abre meu-site.com${caminho}${extra}`;
        output.classList.toggle('demo-erro', !existe);
    };

    base.addEventListener('change', resolver);
    href.addEventListener('input', resolver);
    document.querySelectorAll('.pill-btn[data-href]').forEach(btn => {
        btn.addEventListener('click', () => {
            href.value = btn.dataset.href;
            resolver();
        });
    });
    resolver();
}

// GERADOR DE MAILTO
function setupGeradorMailto() {
    const para = document.getElementById('mail-to');
    const assunto = document.getElementById('mail-subject');
    const corpo = document.getElementById('mail-body');
    const output = document.getElementById('mail-output');
    const link = document.getElementById('mail-link');
    if (!para || !assunto || !corpo || !output || !link) return;

    const gerar = () => {
        const params = [];
        if (assunto.value) params.push('subject=' + encodeURIComponent(assunto.value));
        if (corpo.value) params.push('body=' + encodeURIComponent(corpo.value));
        const href = `mailto:${para.value.trim()}${params.length ? '?' + params.join('&') : ''}`;
        link.href = href;
        output.textContent = `<a href="${href.replace(/&/g, '&amp;')}">Fale conosco</a>`;
    };

    [para, assunto, corpo].forEach(campo => campo.addEventListener('input', gerar));
    gerar();
}

// DOWNLOAD COM BLOB
function setupDownloadBlob() {
    const texto = document.getElementById('blob-text');
    const nome = document.getElementById('blob-name');
    const link = document.getElementById('blob-link');
    if (!texto || !nome || !link) return;

    let urlAtual = null;
    const atualizar = () => {
        if (urlAtual) URL.revokeObjectURL(urlAtual);
        urlAtual = URL.createObjectURL(new Blob([texto.value], { type: 'text/plain;charset=utf-8' }));
        link.href = urlAtual;
        link.download = nome.value.trim() || 'arquivo.txt';
    };

    texto.addEventListener('input', atualizar);
    nome.addEventListener('input', atualizar);
    atualizar();
}