/* intro, cursor, botões magnéticos, entradas no scroll, parallax, faixa e o filtro da Work. */
(function () {
    'use strict';

    var raiz = document.documentElement;
    var reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var comRato = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    raiz.classList.add('js');

    /* Intro da homepage: só corre na primeira visita da sessão (sessionStorage).
       Nas seguintes tiro as classes da animação e a página aparece logo. */
    function iniciarIntro() {
        var hero = document.querySelector('.topo-homepage-intro');
        if (!hero) { return; }

        var vista = false;
        try { vista = sessionStorage.getItem('introVista') === '1'; } catch (e) { vista = false; }

        if (vista) {
            hero.classList.remove('topo-homepage-intro');
            ['intro-1', 'intro-2', 'intro-3'].forEach(function (c) {
                Array.prototype.forEach.call(document.querySelectorAll('.' + c), function (el) {
                    el.classList.remove(c);
                });
            });
        } else {
            try { sessionStorage.setItem('introVista', '1'); } catch (e) { }
        }
    }

    /* Cursor que segue o rato: só com rato (não em ecrãs tácteis).
       A bola anda atrás do rato com um atraso (18% do caminho por frame)
       e muda de tamanho conforme o que está por baixo (link ou cartão = VER). */
    function iniciarCursor() {
        if (!comRato) { return; }
        var host = document.createElement('div');
        host.className = 'cursor-host';
        host.setAttribute('aria-hidden', 'true');
        host.innerHTML = '<div class="cursor-seguir"><div class="cursor-bola"><span class="cursor-txt">VER</span></div></div>';
        document.body.appendChild(host);
        raiz.classList.add('tem-cursor');

        var seguir = host.firstChild;
        var alvoX = 0, alvoY = 0;
        var x = 0, y = 0;
        var visivel = false;
        var selVer = '.botao a, .botao-projeto, .cartao-projeto, .lista-categorias a, .filtro';
        var selLink = 'a, button, summary';
        function desenhar() {
            var o = host.getBoundingClientRect();
            x += (alvoX - x) * 0.18;
            y += (alvoY - y) * 0.18;
            seguir.style.transform = 'translate(' + (x - o.left) + 'px,' + (y - o.top) + 'px)';
            requestAnimationFrame(desenhar);
        }
        function estado(alvo) {
            var ver = alvo.closest(selVer);
            var link = alvo.closest(selLink);
            seguir.classList.toggle('ver', !!ver);
            seguir.classList.toggle('link', !ver && !!link);
            seguir.classList.toggle('lima', !!alvo.closest('.fundo-preto, .fundo-azul'));
        }

        document.addEventListener('mousemove', function (e) {
            alvoX = e.clientX;
            alvoY = e.clientY;
            if (!visivel) {
                x = alvoX; y = alvoY;
                visivel = true;
                seguir.style.opacity = '1';
            }
            estado(e.target);
        });
        document.addEventListener('mouseleave', function () {
            visivel = false;
            seguir.style.opacity = '0';
        });

        requestAnimationFrame(desenhar);
    }

    /* Botões magnéticos: quando o rato está a menos de 90px, o botão puxa-se
       um pouco na direção dele. O JS só escreve --mx e --my; o CSS aplica com translate. */
    function iniciarMagnetico() {
        if (!comRato || reduzido) { return; }
        var botoes = Array.prototype.slice.call(document.querySelectorAll('.botao a'));
        var alcance = 90;

        document.addEventListener('mousemove', function (e) {
            botoes.forEach(function (b) {
                var r = b.getBoundingClientRect();
                var cx = r.left + r.width / 2;
                var cy = r.top + r.height / 2;
                var dx = e.clientX - cx;
                var dy = e.clientY - cy;
                var perto = Math.abs(dx) < r.width / 2 + alcance && Math.abs(dy) < r.height / 2 + alcance;
                b.style.setProperty('--mx', perto ? (dx * 0.25).toFixed(1) + 'px' : '0px');
                b.style.setProperty('--my', perto ? (dy * 0.4).toFixed(1) + 'px' : '0px');
            });
        });
        document.addEventListener('mouseleave', function () {
            botoes.forEach(function (b) {
                b.style.setProperty('--mx', '0px');
                b.style.setProperty('--my', '0px');
            });
        });
    }
    /* Entrada em cascata no scroll.
       dividirPalavras: parte os títulos em <span class="palavra"> para entrarem uma a uma. */
    function dividirPalavras(el) {
        var nos = [];
        var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) { nos.push(walker.currentNode); }
        nos.forEach(function (no) {
            if (!no.nodeValue.trim()) { return; }
            var frag = document.createDocumentFragment();
            no.nodeValue.split(/(\s+)/).forEach(function (pedaco) {
                if (!pedaco) { return; }
                if (/^\s+$/.test(pedaco)) {
                    frag.appendChild(document.createTextNode(' '));
                } else {
                    var sp = document.createElement('span');
                    sp.className = 'palavra';
                    sp.textContent = pedaco;
                    frag.appendChild(sp);
                }
            });
            no.parentNode.replaceChild(frag, no);
        });
    }

    /* Marca as partes de cada .aparece-scroll com um número (--i) para o atraso,
       e o IntersectionObserver junta .visivel quando o bloco entra no ecrã. */
    function iniciarRevela() {
        var blocos = Array.prototype.slice.call(document.querySelectorAll('.aparece-scroll'));
        var porJanela = 'IntersectionObserver' in window && !reduzido;

        blocos.forEach(function (bloco) {
            Array.prototype.forEach.call(
                bloco.querySelectorAll('.frase-destaque, .frase-galeria, .titulo-secao, .frase-skills'),
                dividirPalavras
            );
            if (bloco.matches('.frase-destaque, .frase-galeria, .titulo-secao, .frase-skills')) { dividirPalavras(bloco); }
            var irmaos = Array.prototype.filter.call(bloco.parentNode.children, function (c) { return c.classList.contains('aparece-scroll'); });
            bloco.style.setProperty('--base', irmaos.indexOf(bloco));
            var partes;
            if (bloco.matches('.imagens-categorias, .retrato')) {
                partes = [bloco];
            } else {
                partes = Array.prototype.filter.call(
                    bloco.querySelectorAll('.palavra, p:not(.frase-destaque):not(.frase-skills), .botao, li, details, img'),
                    function (p) {
                        if (p.matches('li') && p.closest('details')) { return false; }
                        if (p.matches('img') && p.closest('.palavra')) { return false; }
                        return true;
                    }
                );
            }
            partes.forEach(function (p, i) {
                p.classList.add('parte');
                p.style.setProperty('--i', Math.min(i, 14));
            });
        });

        if (!porJanela) {
            blocos.forEach(function (b) { b.classList.add('visivel'); });
            return;
        }
        var obs = new IntersectionObserver(function (entradas) {
            entradas.forEach(function (en) {
                if (en.isIntersecting) {
                    en.target.classList.add('visivel');
                    obs.unobserve(en.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
        blocos.forEach(function (b) { obs.observe(b); });
    }

    /* Parallax: os elementos com data-prof andam um pouco mais devagar ou mais depressa
       que o scroll. O valor fica limitado a 90px para nada sair do sítio. */
    function iniciarProfundidade() {
        if (reduzido) { return; }
        var alvos = Array.prototype.slice.call(document.querySelectorAll('[data-prof]'));
        if (!alvos.length) { return; }
        var dados = [];
        var pendente = false;
        function topoDoc(el) {
            var t = 0;
            while (el) { t += el.offsetTop; el = el.offsetParent; }
            return t;
        }

        function medir() {
            dados = alvos.map(function (el) {
                return { el: el, fator: parseFloat(el.dataset.prof), centro: topoDoc(el) + el.offsetHeight / 2 };
            });
        }

        function atualizar() {
            pendente = false;
            var meio = window.scrollY + window.innerHeight / 2;
            dados.forEach(function (d) {
                var py = (meio - d.centro) * d.fator;
                py = Math.max(-90, Math.min(90, py));
                d.el.style.setProperty('--py', py.toFixed(1) + 'px');
            });
        }

        function pedir() {
            if (!pendente) { pendente = true; requestAnimationFrame(atualizar); }
        }

        window.addEventListener('scroll', pedir, { passive: true });
        window.addEventListener('resize', function () { medir(); pedir(); });
        window.addEventListener('load', function () { medir(); atualizar(); });
        medir();
        atualizar();
    }

    /* Faixa da galeria: com o rato por cima abranda até quase parar (em vez de parar de repente). */
    function iniciarFaixas() {
        if (reduzido || !document.getAnimations) { return; }
        Array.prototype.forEach.call(document.querySelectorAll('.galeria-faixa'), function (faixa) {
            var pista = faixa.querySelector('.faixa-movimento');
            var anim = pista && pista.getAnimations()[0];
            if (!anim) { return; }
            var alvo = 1, atual = 1;

            faixa.addEventListener('mouseenter', function () { alvo = 0.08; });
            faixa.addEventListener('mouseleave', function () { alvo = 1; });

            (function passo() {
                atual += (alvo - atual) * 0.06;
                anim.playbackRate = Math.max(atual, 0.001);
                requestAnimationFrame(passo);
            })();
        });
    }

    /* Página Work: os chips filtram a lista por categoria (atributo hidden)
       e cada projeto troca a imagem, o título, o texto e as tags do palco.
       A categoria ou o projeto fica no endereço (#branding, #kaldi...) para os links da homepage abrirem o certo. */
    function iniciarWork() {
        var lista = document.getElementById('lista');
        if (!lista) { return; }

        var botoes = Array.prototype.slice.call(document.querySelectorAll('.botao-projeto'));
        var itens = Array.prototype.slice.call(lista.querySelectorAll('li'));
        var chips = Array.prototype.slice.call(document.querySelectorAll('.filtro'));
        var img = document.getElementById('palco-img');
        var dCat = document.getElementById('det-cat');
        var dTit = document.getElementById('det-titulo');
        var dDesc = document.getElementById('det-desc');
        var dTags = document.getElementById('det-tags');
        var validos = ['branding', 'design-editorial', 'redes-sociais', 'outros'];
        function mostrar(btn) {
            botoes.forEach(function (b) { b.classList.remove('ativo'); });
            btn.classList.add('ativo');
            img.src = btn.dataset.img;
            img.alt = btn.dataset.alt;
            img.classList.remove('troca');
            void img.offsetWidth;
            img.classList.add('troca');
            dCat.textContent = btn.dataset.catNome;
            dTit.textContent = btn.dataset.titulo;
            dDesc.textContent = btn.dataset.desc;
            dTags.innerHTML = '';
            btn.dataset.tags.split(',').forEach(function (t) {
                var li = document.createElement('li');
                li.textContent = t;
                dTags.appendChild(li);
            });
        }
        function filtrar(cat) {
            chips.forEach(function (c) { c.classList.toggle('ativo', c.dataset.filtro === cat); });
            itens.forEach(function (li) { li.hidden = li.dataset.cat !== cat; });
            var primeiro = lista.querySelector('li:not([hidden]) .botao-projeto');
            if (primeiro) { mostrar(primeiro); }
        }

        /* Passar o rato só troca o projeto quando a lista está ao lado da imagem (1024px ou mais)
           e o rato se mexeu mesmo. No tablet vertical a lista fica por cima do texto: ao fazer
           scroll os nomes passavam por baixo do ponteiro e o projeto mudava sozinho.
           Aí (e sempre que se usa o dedo) só muda com um toque. */
        var listaAoLado = window.matchMedia('(min-width: 1024px)');
        var ratoX = null, ratoY = null;
        function passarRato(b, e) {
            /* null = página acabada de abrir com o rato já parado em cima da lista: não conta */
            var mexeu = ratoX !== null && (e.clientX !== ratoX || e.clientY !== ratoY);
            ratoX = e.clientX;
            ratoY = e.clientY;
            if (e.pointerType !== 'mouse' || !listaAoLado.matches || !mexeu) { return; }
            if (!b.classList.contains('ativo')) { mostrar(b); }
        }
        document.addEventListener('pointermove', function (e) {
            if (!e.target.closest('.botao-projeto')) { ratoX = e.clientX; ratoY = e.clientY; }
        });

        botoes.forEach(function (b) {
            b.addEventListener('pointermove', function (e) { passarRato(b, e); });
            b.addEventListener('focus', function () { mostrar(b); });
            b.addEventListener('click', function () { mostrar(b); });
        });

        chips.forEach(function (c) {
            c.addEventListener('click', function () {
                history.replaceState(null, '', '#' + c.dataset.filtro);
                filtrar(c.dataset.filtro);
            });
        });
        document.getElementById('proximo').addEventListener('click', function (e) {
            e.preventDefault();
            var visiveis = botoes.filter(function (b) { return !b.parentNode.hidden; });
            var i = visiveis.indexOf(document.querySelector('.botao-projeto.ativo'));
            mostrar(visiveis[(i + 1) % visiveis.length]);
        });
        /* O nome de cada projeto é o nome da imagem sem .jpg (ex.: revista-gazatronomia).
           Assim a galeria da homepage abre direto no projeto: work.html#revista-gazatronomia */
        function nomeDe(btn) {
            return btn.dataset.img.replace('imagens/', '').replace('.jpg', '');
        }

        /* Lê o # do endereço: se for uma categoria, filtra; se for um projeto,
           filtra pela categoria dele e mostra-o. Sem # abre em Branding (a primeira). */
        function abrirDoEndereco(primeiraVez) {
            var h = location.hash.replace('#', '');
            var projeto = botoes.filter(function (b) { return nomeDe(b) === h; })[0];
            if (projeto) {
                filtrar(projeto.parentNode.dataset.cat);
                mostrar(projeto);
                /* no telemóvel a imagem fica abaixo da lista, por isso desce até ela */
                var palco = img.parentNode;
                if (palco.getBoundingClientRect().top >= lista.getBoundingClientRect().bottom) {
                    palco.scrollIntoView({ block: 'start' });
                }
            } else if (validos.indexOf(h) > -1) {
                filtrar(h);
            } else if (primeiraVez) {
                filtrar('branding');
            }
        }

        abrirDoEndereco(true);
        window.addEventListener('hashchange', function () { abrirDoEndereco(false); });
    }

    /* Frase de impacto: a palavra "descomplico." começa desarrumada e arruma-se
       com o scroll; o rato (ou o dedo) empurra as letras e elas voltam ao sítio.
       O JS só escreve variáveis (--caos, --mx, --my, --mr); o CSS faz o transform. */
    function iniciarImpacto() {
        var sec = document.querySelector('.impacto');
        if (!sec) { return; }
        var letras = [];

        /* parte cada .mexe em letras; o texto inteiro fica num span para leitores de ecrã */
        Array.prototype.forEach.call(sec.querySelectorAll('.mexe'), function (bloco) {
            var texto = bloco.textContent;
            var caos = bloco.classList.contains('descomplica');
            bloco.textContent = '';
            var leitor = document.createElement('span');
            leitor.className = 'so-leitor';
            leitor.textContent = texto;
            bloco.appendChild(leitor);
            texto.split('').forEach(function (ch) {
                var l = document.createElement('span');
                l.className = 'letra';
                l.setAttribute('aria-hidden', 'true');
                l.textContent = ch;
                /* posição desarrumada de cada letra (só na palavra "descomplico.") */
                if (caos) {
                    l.style.setProperty('--rx', ((Math.random() * 2 - 1) * 0.9).toFixed(2) + 'em');
                    l.style.setProperty('--ry', ((Math.random() * 2 - 1) * 0.7).toFixed(2) + 'em');
                    l.style.setProperty('--rr', Math.round((Math.random() * 2 - 1) * 50) + 'deg');
                }
                bloco.appendChild(l);
                letras.push({ el: l, x: 0, y: 0, r: 0 });
            });
        });

        if (reduzido) { return; }
        sec.classList.add('com-caos');

        /* scroll: --caos vai de 1 (palavra a entrar por baixo) a 0 (palavra a 40% do topo do ecrã) */
        var palavra = sec.querySelector('.descomplica') || sec;
        function medirCaos() {
            var r = palavra.getBoundingClientRect();
            var vh = window.innerHeight;
            var p = (vh - r.top) / (vh * 0.6);
            p = Math.max(0, Math.min(1, p));
            sec.style.setProperty('--caos', (1 - p * p * (3 - 2 * p)).toFixed(3));
        }
        window.addEventListener('scroll', medirCaos, { passive: true });
        window.addEventListener('resize', medirCaos);
        medirCaos();

        /* rato / dedo: as letras a menos de 140px fogem na direção oposta */
        var px = -9999, py = -9999;
        function mover(x, y) { px = x; py = y; }
        sec.addEventListener('pointermove', function (e) { mover(e.clientX, e.clientY); });
        sec.addEventListener('pointerleave', function () { mover(-9999, -9999); });
        sec.addEventListener('touchmove', function (e) {
            var t = e.touches[0];
            mover(t.clientX, t.clientY);
        }, { passive: true });
        sec.addEventListener('touchend', function () { mover(-9999, -9999); });

        var visivel = false;
        new IntersectionObserver(function (en) {
            visivel = en[0].isIntersecting;
            if (visivel) { requestAnimationFrame(passo); }
        }).observe(sec);

        function passo() {
            letras.forEach(function (l) {
                var b = l.el.getBoundingClientRect();
                var dx = b.left + b.width / 2 - px;
                var dy = b.top + b.height / 2 - py;
                var d = Math.sqrt(dx * dx + dy * dy);
                var tx = 0, ty = 0, tr = 0;
                if (d < 140) {
                    var f = 1 - d / 140;
                    tx = (dx / (d || 1)) * f * 60;
                    ty = (dy / (d || 1)) * f * 60;
                    tr = (dx > 0 ? 1 : -1) * f * 35;
                }
                /* cada letra anda 12% do caminho por frame: foge depressa e volta com calma */
                l.x += (tx - l.x) * 0.12;
                l.y += (ty - l.y) * 0.12;
                l.r += (tr - l.r) * 0.12;
                l.el.style.setProperty('--mx', l.x.toFixed(1) + 'px');
                l.el.style.setProperty('--my', l.y.toFixed(1) + 'px');
                l.el.style.setProperty('--mr', l.r.toFixed(1) + 'deg');
            });
            if (visivel) { requestAnimationFrame(passo); }
        }
    }

    /* Arranque */
    iniciarIntro();
    iniciarImpacto();
    iniciarCursor();
    iniciarMagnetico();
    iniciarRevela();
    iniciarProfundidade();
    iniciarFaixas();
    iniciarWork();
})();
