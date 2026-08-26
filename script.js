// =========================================
// SENDA 17 - SCRIPT PRINCIPAL
// =========================================


// =========================================
// MENÚ MÓVIL
// =========================================

const menuToggle =
    document.getElementById("menuToggle");

const navLinks =
    document.getElementById("navLinks");


if (menuToggle && navLinks) {

    menuToggle.addEventListener("click", () => {

        navLinks.classList.toggle("active");

        menuToggle.textContent =
            navLinks.classList.contains("active")
                ? "✕"
                : "☰";

    });


    document
        .querySelectorAll(".nav-links a")
        .forEach(link => {

            link.addEventListener("click", () => {

                navLinks.classList.remove("active");

                menuToggle.textContent = "☰";

            });

        });

}


// =========================================
// BOTÓN VOLVER ARRIBA
// =========================================

const backToTop =
    document.getElementById("backToTop");


if (backToTop) {

    window.addEventListener("scroll", () => {

        if (window.scrollY > 500) {

            backToTop.classList.add("show");

        } else {

            backToTop.classList.remove("show");

        }

    });


    backToTop.addEventListener("click", () => {

        window.scrollTo({

            top: 0,

            behavior: "smooth"

        });

    });

}


// =========================================
// ANIMACIONES
// =========================================

const animatedElements =
    document.querySelectorAll(
        ".service-card, .area, .timeline-item, .team-card, .stat, .news-card"
    );


animatedElements.forEach(element => {

    element.classList.add("reveal");

});


const observer =
    new IntersectionObserver(

        entries => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add(
                        "visible"
                    );

                    observer.unobserve(
                        entry.target
                    );

                }

            });

        },

        {
            threshold: 0.12
        }

    );


animatedElements.forEach(element => {

    observer.observe(element);

});


// =========================================
// HEADER AL HACER SCROLL
// =========================================

const header =
    document.querySelector(".header");


if (header) {

    window.addEventListener("scroll", () => {

        if (window.scrollY > 50) {

            header.style.boxShadow =
                "0 8px 30px rgba(23, 59, 43, 0.08)";

        } else {

            header.style.boxShadow =
                "none";

        }

    });

}


// =========================================
// AÑO AUTOMÁTICO
// =========================================

const copyright =
    document.querySelector(".copyright");


if (copyright) {

    copyright.textContent =
        `© ${new Date().getFullYear()} SENDA 17 · Servicio de Asesoramiento Rural`;

}


// =========================================
// NOTICIAS Y AVISOS
// =========================================

const newsContainer =
    document.querySelector(".news-grid");


const RSS_API =
    "https://api.rss2json.com/v1/api.json?rss_url=";


// Fuentes de información

const newsFeeds = [

    {

        name: "MAPA",

        type: "NOTICIAS AGRÍCOLAS",

        url:
            "https://news.google.com/rss/search?q=" +

            encodeURIComponent(
                "agricultura España site:mapa.gob.es"
            ) +

            "&hl=es&gl=ES&ceid=ES:es"

    },


    {

        name: "SANIDAD VEGETAL",

        type: "AVISO FITOSANITARIO",

        url:
            "https://news.google.com/rss/search?q=" +

            encodeURIComponent(
                "(pulgón OR pulgones OR septoria OR roya OR plagas) site:itacyl.es"
            ) +

            "&hl=es&gl=ES&ceid=ES:es"

    },


    {

        name: "ITACyL",

        type: "AVISO DE PLAGAS",

        url:
            "https://news.google.com/rss/search?q=" +

            encodeURIComponent(
                "site:plagas.itacyl.es avisos plagas"
            ) +

            "&hl=es&gl=ES&ceid=ES:es"

    }

];


// =========================================
// LIMPIAR TEXTO
// =========================================

function cleanText(text) {

    if (!text) return "";

    const temporary =
        document.createElement("div");

    temporary.innerHTML = text;

    return temporary.textContent
        .replace(/\s+/g, " ")
        .trim();

}


// =========================================
// FECHA
// =========================================

function formatDate(dateString) {

    const date =
        new Date(dateString);


    if (Number.isNaN(date.getTime())) {

        return "Fecha no disponible";

    }


    return date.toLocaleDateString(
        "es-ES",
        {

            day: "2-digit",

            month: "2-digit",

            year: "numeric"

        }
    );

}


// =========================================
// CREAR TARJETA
// =========================================

function createNewsCard(item, feed) {

    const article =
        document.createElement("article");


    article.className =
        "news-card";


    const title =
        cleanText(item.title);


    const description =
        cleanText(item.description) ||
        "Consulta la información publicada por la fuente oficial.";


    const date =
        formatDate(item.pubDate);


    const link =
        item.link || "#";


    article.innerHTML = `

        <div class="news-meta">

            <span class="news-tag">
                ${feed.type}
            </span>

            <span class="news-date">
                ${date}
            </span>

        </div>


        <h3>
            ${title}
        </h3>


        <p>
            ${description}
        </p>


        <a
            href="${link}"
            target="_blank"
            rel="noopener noreferrer"
            class="news-link"
        >
            Ver información completa →
        </a>

    `;


    return article;

}


// =========================================
// CARGAR RSS
// =========================================

async function loadFeed(feed) {

    const response =
        await fetch(
            RSS_API +
            encodeURIComponent(feed.url)
        );


    if (!response.ok) {

        throw new Error(
            "No se pudo consultar el RSS"
        );

    }


    const data =
        await response.json();


    if (
        data.status !== "ok" ||
        !Array.isArray(data.items)
    ) {

        throw new Error(
            "RSS no disponible"
        );

    }


    return data.items;

}


// =========================================
// CARGAR NOTICIAS
// =========================================

async function loadNews() {

    if (!newsContainer) return;


    newsContainer.innerHTML = `

        <article class="news-card">

            <div class="news-meta">

                <span class="news-tag">
                    ACTUALIZANDO
                </span>

            </div>

            <h3>
                Buscando noticias y avisos...
            </h3>

            <p>
                Consultando automáticamente las
                fuentes agrícolas y fitosanitarias.
            </p>

        </article>

    `;


    try {

        const results =
            await Promise.allSettled(

                newsFeeds.map(
                    feed => loadFeed(feed)
                )

            );


        let allNews = [];


        results.forEach(
            (result, index) => {

                if (
                    result.status ===
                    "fulfilled"
                ) {

                    result.value.forEach(item => {

                        allNews.push({

                            ...item,

                            feed:
                                newsFeeds[index]

                        });

                    });

                }

            }
        );


        // Eliminar duplicados

        const unique = [];

        const seen =
            new Set();


        allNews.forEach(item => {

            const key =
                cleanText(item.title)
                    .toLowerCase();


            if (!seen.has(key)) {

                seen.add(key);

                unique.push(item);

            }

        });


        // Ordenar por fecha

        unique.sort((a, b) => {

            return (

                new Date(
                    b.pubDate || 0
                ) -

                new Date(
                    a.pubDate || 0
                )

            );

        });


        // Máximo 9 noticias

        const latestNews =
            unique.slice(0, 9);


        newsContainer.innerHTML = "";


        if (latestNews.length === 0) {

            newsContainer.innerHTML = `

                <article class="news-card">

                    <div class="news-meta">

                        <span class="news-tag">
                            INFORMACIÓN
                        </span>

                    </div>

                    <h3>
                        No hay avisos disponibles
                    </h3>

                    <p>
                        No se ha encontrado
                        información nueva.
                    </p>

                </article>

            `;

            return;

        }


        latestNews.forEach(item => {

            newsContainer.appendChild(

                createNewsCard(
                    item,
                    item.feed
                )

            );

        });


        // Animaciones de las nuevas tarjetas

        const cards =
            newsContainer.querySelectorAll(
                ".news-card"
            );


        cards.forEach(card => {

            card.classList.add("reveal");

            observer.observe(card);

        });


    } catch (error) {

        console.error(
            "Error cargando noticias:",
            error
        );


        newsContainer.innerHTML = `

            <article class="news-card">

                <div class="news-meta">

                    <span class="news-tag">
                        INFORMACIÓN
                    </span>

                </div>

                <h3>
                    No se han podido actualizar
                    las noticias
                </h3>

                <p>
                    Las fuentes pueden no estar
                    disponibles temporalmente.
                </p>

                <a
                    href="https://www.mapa.gob.es/es/"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="news-link"
                >
                    Consultar MAPA →
                </a>

            </article>

        `;

    }

}


// Cargar noticias al entrar

loadNews();


// Actualizar cada 30 minutos

setInterval(
    loadNews,
    30 * 60 * 1000
);


// =========================================
// ÁREA PERSONAL
// =========================================

const loginBox =
    document.getElementById("loginBox");

const registerBox =
    document.getElementById("registerBox");

const showRegister =
    document.getElementById("showRegister");

const showLogin =
    document.getElementById("showLogin");


// =========================================
// CAMBIAR A REGISTRO
// =========================================

if (showRegister) {

    showRegister.addEventListener(
        "click",
        () => {

            loginBox.classList.add(
                "hidden"
            );

            registerBox.classList.remove(
                "hidden"
            );

            window.location.hash =
                "area-personal";

        }
    );

}


// =========================================
// CAMBIAR A LOGIN
// =========================================

if (showLogin) {

    showLogin.addEventListener(
        "click",
        () => {

            registerBox.classList.add(
                "hidden"
            );

            loginBox.classList.remove(
                "hidden"
            );

            window.location.hash =
                "area-personal";

        }
    );

}


// =========================================
// FORMULARIO LOGIN
// =========================================

const loginForm =
    document.getElementById("loginForm");

const loginMessage =
    document.getElementById("loginMessage");


if (loginForm) {

    loginForm.addEventListener(
        "submit",
        event => {

            event.preventDefault();


            const email =
                document.getElementById(
                    "loginEmail"
                ).value.trim();


            const password =
                document.getElementById(
                    "loginPassword"
                ).value;


            if (!email || !password) {

                loginMessage.textContent =
                    "Completa todos los campos.";

                return;

            }


            loginMessage.textContent =
                "El sistema de acceso se conectará a la base de datos próximamente.";

        }
    );

}


// =========================================
// FORMULARIO REGISTRO
// =========================================

const registerForm =
    document.getElementById(
        "registerForm"
    );


const registerMessage =
    document.getElementById(
        "registerMessage"
    );


if (registerForm) {

    registerForm.addEventListener(
        "submit",
        event => {

            event.preventDefault();


            const name =
                document.getElementById(
                    "registerName"
                ).value.trim();


            const email =
                document.getElementById(
                    "registerEmail"
                ).value.trim();


            const password =
                document.getElementById(
                    "registerPassword"
                ).value;


            const password2 =
                document.getElementById(
                    "registerPassword2"
                ).value;


            if (
                !name ||
                !email ||
                !password ||
                !password2
            ) {

                registerMessage.textContent =
                    "Completa todos los campos.";

                return;

            }


            if (password.length < 6) {

                registerMessage.textContent =
                    "La contraseña debe tener al menos 6 caracteres.";

                return;

            }


            if (password !== password2) {

                registerMessage.textContent =
                    "Las contraseñas no coinciden.";

                return;

            }


            registerMessage.textContent =
                "El registro se conectará a la base de datos próximamente.";

        }
    );

}


// =========================================
// EFECTO SUAVE EN BOTONES
// =========================================

document
    .querySelectorAll(".btn")
    .forEach(button => {

        button.addEventListener(
            "mouseenter",
            () => {

                button.style.transform =
                    "translateY(-3px)";

            }
        );


        button.addEventListener(
            "mouseleave",
            () => {

                button.style.transform =
                    "translateY(0)";

            }
        );

    });