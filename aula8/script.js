// Script para Aula 8 - HTML Semântico Moderno

document.addEventListener('DOMContentLoaded', () => {
    const hero = document.getElementById('btn-hero');
    hero?.addEventListener('click', () => {
        document.getElementById('toc-section')?.scrollIntoView({ behavior: 'smooth' });
    });

    window.addEventListener('scroll', () => {
        document.querySelector('.scroll-to-top')?.classList.toggle('visible', window.scrollY > 300);
    });

    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', event => {
            const href = link.getAttribute('href');
            if (!href || href === '#') return;
            const target = document.querySelector(href);
            if (target) {
                event.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    setupCopyButtons();
    setupOutline();
    setupSemanticLab();
});

function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function setupCopyButtons() {
    document.querySelectorAll('pre > code.code-block').forEach(code => {
        const pre = code.parentElement;
        pre.style.position = 'relative';
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'copy-code-btn';
        button.title = 'Copiar código';
        button.innerHTML = '<img src="../img/clone.png" alt="Copiar">';
        button.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(code.innerText);
                button.style.opacity = '0.5';
                setTimeout(() => { button.style.opacity = '1'; }, 1500);
            } catch {
                alert('Erro ao copiar o código.');
            }
        });
        pre.append(button);
    });
}

function setupOutline() {
    const input = document.getElementById('outline-input');
    const output = document.getElementById('outline-result');
    if (!input || !output) return;

    const update = () => {
        const doc = new DOMParser().parseFromString(input.value, 'text/html');
        const headings = [...doc.querySelectorAll('h1,h2,h3,h4,h5,h6')];
        output.innerHTML = '';
        if (!headings.length) {
            output.textContent = 'Nenhum título encontrado.';
            return;
        }

        const fragment = document.createDocumentFragment();
        let h1 = 0;
        let previousLevel = 0;
        const warnings = [];
        headings.forEach(heading => {
            const level = Number(heading.tagName.slice(1));
            const line = document.createElement('div');
            line.className = 'outline-line';
            line.style.paddingLeft = `${(level - 1) * 1.25}rem`;
            line.innerHTML = `<span>${heading.tagName.toLowerCase()}</span> ${escapeText(heading.textContent.trim())}`;
            if (previousLevel && level > previousLevel + 1) {
                line.classList.add('warn');
                line.innerHTML += ` <em>— pulou de h${previousLevel} para h${level}</em>`;
                warnings.push(`nível pulado antes de "${heading.textContent.trim()}"`);
            }
            fragment.append(line);
            if (level === 1) h1 += 1;
            previousLevel = level;
        });
        const summary = document.createElement('p');
        summary.className = warnings.length || h1 !== 1 ? 'outline-summary warn' : 'outline-summary ok';
        if (h1 !== 1) warnings.push(`${h1} h1 encontrados`);
        summary.textContent = warnings.length ? `⚠️ ${warnings.join(' · ')}` : '✅ Hierarquia consistente e um único h1.';
        fragment.append(summary);
        output.append(fragment);
    };

    input.addEventListener('input', update);
    update();
}

const semanticExamples = {
    bad: `<div class="header">
  <div class="logo">Blog</div>
  <div class="menu"><a href="/">Início</a></div>
</div>
<div class="content">
  <div class="title">Notícia</div>
  <div>Texto principal...</div>
  <div class="sidebar">Mais lidos</div>
</div>
<div class="footer">Rodapé</div>`,
    good: `<header>
  <h1>Blog</h1>
  <nav aria-label="Principal">
    <ul><li><a href="/">Início</a></li></ul>
  </nav>
</header>
<main>
  <article>
    <h2>Notícia</h2>
    <p>Texto principal...</p>
  </article>
  <aside><h2>Mais lidos</h2></aside>
</main>
<footer>Rodapé</footer>`,
    issues: `<header><h1>Blog</h1></header>
<main>
  <h3>Assunto principal</h3>
  <section><p>Sem título.</p></section>
</main>
<main>Outro conteúdo principal.</main>`
};

function setupSemanticLab() {
    const input = document.getElementById('semantic-input');
    const report = document.getElementById('semantic-report');
    if (!input || !report) return;

    const audit = () => {
        const doc = new DOMParser().parseFromString(input.value, 'text/html');
        const body = doc.body;
        const items = [];

        const semantic = [...body.querySelectorAll('header,nav,main,article,section,aside,footer,address,figure,details,search')];
        items.push({
            ok: semantic.length > 0,
            text: `${semantic.length} elemento(s) semântico(s): ${semantic.map(el => el.tagName.toLowerCase()).join(', ') || 'nenhum'}`
        });

        const mainCount = body.querySelectorAll('main').length;
        items.push({ ok: mainCount === 1, text: `${mainCount} <main> — esperado exatamente 1` });

        const headings = [...body.querySelectorAll('h1,h2,h3,h4,h5,h6')];
        const h1 = headings.filter(h => h.tagName === 'H1').length;
        items.push({ ok: h1 === 1, text: `${h1} h1 — normalmente esperado 1` });

        let skipped = false;
        headings.forEach((heading, index) => {
            if (!index) return;
            const before = Number(headings[index - 1].tagName.slice(1));
            const current = Number(heading.tagName.slice(1));
            if (current > before + 1) skipped = true;
        });
        items.push({ ok: !skipped, text: skipped ? 'Há salto entre níveis de título' : 'Títulos sem salto de nível' });

        const navs = [...body.querySelectorAll('nav')];
        if (navs.length > 1) {
            const named = navs.every(nav => nav.hasAttribute('aria-label') || nav.hasAttribute('aria-labelledby'));
            items.push({ ok: named, text: `${navs.length} navs; ${named ? 'todos nomeados' : 'alguns sem nome'}` });
        }

        const unnamedSections = [...body.querySelectorAll('section')].filter(section =>
            !section.querySelector('h1,h2,h3,h4,h5,h6') &&
            !section.hasAttribute('aria-label') &&
            !section.hasAttribute('aria-labelledby')
        );
        items.push({ ok: unnamedSections.length === 0, text: `${unnamedSections.length} section(ões) sem título ou nome acessível` });

        const clickableDivs = [...body.querySelectorAll('div[onclick], span[onclick], div[role="button"], span[role="button"]')];
        items.push({ ok: clickableDivs.length === 0, text: `${clickableDivs.length} botão(ões) falso(s) com div/span` });

        report.innerHTML = '';
        const list = document.createElement('ul');
        list.className = 'audit-list';
        items.forEach(item => {
            const li = document.createElement('li');
            li.className = item.ok ? 'audit-ok' : 'audit-warn';
            li.textContent = `${item.ok ? '✅' : '⚠️'} ${item.text}`;
            list.append(li);
        });
        report.append(list);
    };

    document.querySelectorAll('[data-semantic-example]').forEach(button => {
        button.addEventListener('click', () => {
            input.value = semanticExamples[button.dataset.semanticExample];
            audit();
        });
    });
    input.addEventListener('input', audit);
    input.value = semanticExamples.good;
    audit();
}

function escapeText(text) {
    return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}