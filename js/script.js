
/*==========================================================
    ESCOLA BÍBLICA ATALAIA
    script.js
==========================================================*/

"use strict";

/*==========================================================
    ELEMENTOS PRINCIPAIS
==========================================================*/

const cursos = document.querySelectorAll(".curso");
const botoesCursos = document.querySelectorAll(".curso-btn");

const barraProgresso = document.querySelector("#barraProgresso");
const textoProgresso = document.querySelector("#textoProgresso");


/*==========================================================
    ACORDEÃO DOS MÓDULOS
==========================================================*/

function fecharTodosOsCursos() {

    cursos.forEach((curso) => {

        curso.classList.remove("open");

        const botao = curso.querySelector(".curso-btn");

        if (botao) {
            botao.setAttribute("aria-expanded", "false");
        }

    });

}


function abrirCurso(curso, rolar = false) {

    if (!curso) return;

    fecharTodosOsCursos();

    curso.classList.add("open");

    const botao = curso.querySelector(".curso-btn");

    if (botao) {

        botao.setAttribute("aria-expanded", "true");

    }

    const indice = Array.from(cursos).indexOf(curso);

    if (indice !== -1) {

        localStorage.setItem("cursoAberto", indice);

    }

    if (rolar && botao) {

        setTimeout(() => {

            botao.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        }, 150);

    }

}


/*==========================================================
    EVENTOS DOS MÓDULOS
==========================================================*/

botoesCursos.forEach((botao) => {

    botao.addEventListener("click", () => {

        const curso = botao.closest(".curso");

        if (!curso) return;

        const jaEstaAberto = curso.classList.contains("open");

        if (jaEstaAberto) {

            fecharTodosOsCursos();

            localStorage.removeItem("cursoAberto");

        } else {

            abrirCurso(curso, true);

        }

    });

});


/*==========================================================
    RESTAURAR ÚLTIMO MÓDULO ABERTO
==========================================================*/

if (cursos.length > 0) {

    const cursoSalvo = localStorage.getItem("cursoAberto");

    const indiceSalvo = Number(cursoSalvo);

    if (
        cursoSalvo !== null &&
        Number.isInteger(indiceSalvo) &&
        indiceSalvo >= 0 &&
        indiceSalvo < cursos.length
    ) {

        abrirCurso(cursos[indiceSalvo]);

    } else {

        abrirCurso(cursos[0]);

    }

}


/*==========================================================
    ACORDEÃO DAS LIÇÕES

    As lições utilizam:
    <details class="lesson-accordion">
        <summary class="lesson-heading">
==========================================================*/

// O navegador controla automaticamente a abertura
// e o fechamento das lições por meio de details/summary.


/*==========================================================
    ACORDEÃO DA AVALIAÇÃO
==========================================================*/

function toggleAssessment(button) {

    if (!button) return;

    const content = button.nextElementSibling;

    if (!content) return;

    const isOpen = content.classList.toggle("open");

    button.setAttribute("aria-expanded", String(isOpen));

}

// Disponibiliza a função para chamadas pelo HTML:
// onclick="toggleAssessment(this)"
window.toggleAssessment = toggleAssessment;


/*==========================================================
    RODAPÉ — ANO AUTOMÁTICO
==========================================================*/

const ano = new Date().getFullYear();

const rodape = document.querySelector("footer p:last-child");

if (rodape) {

    rodape.innerHTML = `© ${ano} Ministério Atalaia`;

}


/*==========================================================
    CAMPO DE PESQUISA
==========================================================*/

const pesquisa = document.querySelector("#pesquisa");

const todasAsLicoes = document.querySelectorAll(
    ".lesson-accordion"
);

if (pesquisa) {

    pesquisa.addEventListener("input", () => {

        const texto = pesquisa.value
            .trim()
            .toLocaleLowerCase("pt-BR");

        // Quando a pesquisa estiver vazia,
        // todas as lições voltam a aparecer.

        if (texto === "") {

            todasAsLicoes.forEach((licao) => {

                licao.style.display = "";

            });

            cursos.forEach((curso) => {

                curso.style.display = "";

            });

            return;

        }

        cursos.forEach((curso) => {

            const licoesDoCurso = curso.querySelectorAll(
                ".lesson-accordion"
            );

            let encontrouLicao = false;

            licoesDoCurso.forEach((licao) => {

                const conteudo = licao.innerText
                    .toLocaleLowerCase("pt-BR");

                const encontrou = conteudo.includes(texto);

                licao.style.display = encontrou ? "" : "none";

                if (encontrou) {

                    encontrouLicao = true;

                    // Abre a lição encontrada.
                    licao.open = true;

                }

            });

            // Mostra somente os módulos que possuem
            // pelo menos uma lição correspondente.

            curso.style.display = encontrouLicao ? "" : "none";

            if (encontrouLicao) {

                abrirCurso(curso);

            }

        });

    });

}


/*==========================================================
    BOTÃO VOLTAR AO TOPO
==========================================================*/

const voltarTopo = document.querySelector("#voltarTopo");

if (voltarTopo) {

    function verificarScroll() {

        voltarTopo.style.display =
            window.scrollY > 300 ? "block" : "none";

    }

    window.addEventListener("scroll", verificarScroll);

    verificarScroll();

    voltarTopo.addEventListener("click", () => {

        window.scrollTo({

            top: 0,

            behavior: "smooth"

        });

    });

}


/*==========================================================
    LIÇÕES — MARCAR COMO CONCLUÍDAS
==========================================================*/

const licoes = document.querySelectorAll(
    ".lesson-accordion"
);


licoes.forEach((licao, indice) => {

    const conteudo = licao.querySelector(".lesson-content");

    if (!conteudo) return;

    // Evita criar o botão mais de uma vez.
    if (conteudo.querySelector(".btn-concluir")) return;

    const botao = document.createElement("button");

    botao.type = "button";

    botao.className = "btn-concluir";

    const chave = "licao_" + indice;

    const concluida = localStorage.getItem(chave) === "ok";

    if (concluida) {

        botao.innerHTML = "✅ Aula Concluída";

        botao.disabled = true;

        botao.classList.add("concluida");

    } else {

        botao.innerHTML = "✔ Concluir Aula";

    }

    conteudo.appendChild(botao);


    botao.addEventListener("click", () => {

        localStorage.setItem(chave, "ok");

        botao.innerHTML = "✅ Aula Concluída";

        botao.disabled = true;

        botao.classList.add("concluida");

        atualizarProgresso();

    });

});


/*==========================================================
    PROGRESSO GERAL DO CURSO
==========================================================*/

function atualizarProgresso() {

    const total = licoes.length;

    let concluidas = 0;

    licoes.forEach((licao, indice) => {

        const chave = "licao_" + indice;

        if (localStorage.getItem(chave) === "ok") {

            concluidas++;

        }

    });

    const porcentagem = total > 0
        ? Math.round((concluidas / total) * 100)
        : 0;


    if (barraProgresso) {

        barraProgresso.style.width = porcentagem + "%";

        barraProgresso.setAttribute(
            "aria-valuenow",
            porcentagem
        );

    }


    if (textoProgresso) {

        textoProgresso.textContent =
            porcentagem + "% concluído";

    }

}

atualizarProgresso();


/*==========================================================
    ÁUDIOS — SALVAR E CONTINUAR DE ONDE PAROU
==========================================================*/

const audios = document.querySelectorAll("audio");


audios.forEach((audio, indice) => {

    const chave = "audio_" + indice;

    const tempoSalvo = localStorage.getItem(chave);


    // Aguarda os metadados para restaurar o tempo.
    function restaurarAudio() {

        if (!tempoSalvo) return;

        const tempo = Number(tempoSalvo);

        if (
            Number.isFinite(tempo) &&
            tempo >= 0 &&
            (
                !Number.isFinite(audio.duration) ||
                tempo < audio.duration
            )
        ) {

            audio.currentTime = tempo;

        }

    }


    if (audio.readyState >= 1) {

        restaurarAudio();

    } else {

        audio.addEventListener(
            "loadedmetadata",
            restaurarAudio,
            { once: true }
        );

    }


    // Salva a posição atual da reprodução.
    audio.addEventListener("timeupdate", () => {

        if (Number.isFinite(audio.currentTime)) {

            localStorage.setItem(
                chave,
                audio.currentTime
            );

        }

    });


    // Ao terminar, reinicia o ponto salvo.
    audio.addEventListener("ended", () => {

        localStorage.removeItem(chave);

    });

});


/*==========================================================
    FINAL
==========================================================*/

console.log(
    "Escola Bíblica Atalaia carregada com sucesso."
);





/* =========================================
   POPUP DA BIBLIOTECA
========================================= */

function abrirBiblioteca() {

    const modal = document.getElementById("bibliotecaModal");

    if (!modal) return;

    modal.classList.add("ativo");
    modal.setAttribute("aria-hidden", "false");

    document.body.style.overflow = "hidden";

    modal.querySelector(".biblioteca-fechar").focus();

}


function fecharBiblioteca() {

    const modal = document.getElementById("bibliotecaModal");

    if (!modal) return;

    modal.classList.remove("ativo");
    modal.setAttribute("aria-hidden", "true");

    document.body.style.overflow = "";

}


document.addEventListener("keydown", function(event) {

    if (event.key === "Escape") {
        fecharBiblioteca();
    }

});