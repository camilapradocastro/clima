
// ELEMENTOS DO HTML

const campoCidade = document.getElementById("cidade");
const botaoPesquisar = document.getElementById("btn-pesquisar");
const mensagemStatus = document.getElementById("mensagem-status");

// PESQUISAR CIDADE

async function pesquisarClima() {

    const cidade = campoCidade.value.trim();

    if (cidade === "") {
        mensagemStatus.textContent = "Digite o nome de uma cidade!";
        mensagemStatus.style.color = "#D9534F";
        return;
    }

    mensagemStatus.textContent = "Buscando informações do clima...";
    mensagemStatus.style.color = "#347D68";

    botaoPesquisar.disabled = true;
    botaoPesquisar.textContent = "Buscando...";

    try {

        // BUSCAR AS COORDENADAS DA CIDADE

        const respostaCidade = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cidade)}&count=1&language=pt&format=json`
        );

        const dadosCidade = await respostaCidade.json();

        if (!dadosCidade.results || dadosCidade.results.length === 0) {

            mensagemStatus.textContent = "Cidade não encontrada. Tente novamente!";
            mensagemStatus.style.color = "#D9534F";

            return;
        }

        const local = dadosCidade.results[0];

        // BUSCAR AS INFORMAÇÕES DO CLIMA

        const respostaClima = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${local.latitude}&longitude=${local.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`
        );

        const dadosClima = await respostaClima.json();

        const clima = dadosClima.current;

// BUSCAR A PREVISÃO DOS PRÓXIMOS 5 DIAS

const respostaPrevisao = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${local.latitude}&longitude=${local.longitude}&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`
);

const dadosPrevisao = await respostaPrevisao.json();

mostrarPrevisao(dadosPrevisao.daily);


        // ATUALIZAR AS INFORMAÇÕES NA TELA

        document.getElementById("nome-cidade").textContent =
            `${local.name}, ${local.admin1 || local.country}`;

        document.getElementById("temperatura").textContent =
            `${Math.round(clima.temperature_2m)}°C`;

        document.getElementById("umidade").textContent =
            `${clima.relative_humidity_2m}%`;

        document.getElementById("vento").textContent =
            `${clima.wind_speed_10m} km/h`;

        document.getElementById("sensacao").textContent =
            `${Math.round(clima.apparent_temperature)}°C`;

        document.getElementById("descricao-clima").textContent =
            "Condições atuais do tempo";

        document.getElementById("icone-clima").textContent =
            obterIconeClima(clima.weather_code);

        mensagemStatus.textContent = "Clima atualizado com sucesso!";
        mensagemStatus.style.color = "#347D68";

        // MOSTRAR DATA E HORÁRIO DA ATUALIZAÇÃO

const agora = new Date();

const dataFormatada = agora.toLocaleDateString("pt-BR");

const horarioFormatado = agora.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit"
});

document.getElementById("ultima-atualizacao").textContent =
    `Última atualização: ${dataFormatada} às ${horarioFormatado}`;
salvarNoHistorico(local.name);
    } catch (erro) {

        console.error("Erro ao consultar o clima:", erro);

        mensagemStatus.textContent =
            "Não foi possível consultar o clima. Tente novamente.";

        mensagemStatus.style.color = "#D9534F";

    } finally {

        botaoPesquisar.disabled = false;
        botaoPesquisar.textContent = "Pesquisar";

    }

}

// MOSTRAR A PREVISÃO NA TELA


function mostrarPrevisao(dados) {

    const containerPrevisao = document.getElementById("dias-previsao");

    containerPrevisao.innerHTML = "";

    for (let i = 0; i < 5; i++) {

        const data = new Date(dados.time[i] + "T12:00:00");

        const dia = data.toLocaleDateString("pt-BR", {
            weekday: "long"
        });

        const diaFormatado = dia.charAt(0).toUpperCase() + dia.slice(1);

        const icone = obterIconeClima(dados.weather_code[i]);

        const descricao = obterDescricaoClima(dados.weather_code[i]);

        const maxima = Math.round(dados.temperature_2m_max[i]);
        const minima = Math.round(dados.temperature_2m_min[i]);

        const cartao = document.createElement("div");

        cartao.classList.add("dia-previsao");

        cartao.innerHTML = `
            <h3>${diaFormatado}</h3>
            <div class="icone">${icone}</div>
            <p class="descricao-previsao">${descricao}</p>
            <div class="temperaturas">
                <span>${maxima}°</span> /
                <span>${minima}°</span>
            </div>
        `;

        containerPrevisao.appendChild(cartao);

    }


}

// IDENTIFICAR O ÍCONE DO CLIMA

// DESCREVER AS CONDIÇÕES DO TEMPO

function obterDescricaoClima(codigo) {

    if (codigo === 0) return "Ensolarado";

    if (codigo === 1) return "Pouco nublado";

    if (codigo === 2) return "Parcialmente nublado";

    if (codigo === 3) return "Nublado";

    if ([45, 48].includes(codigo)) return "Neblina";

    if ([51, 53, 55, 56, 57].includes(codigo)) return "Garoa";

    if ([61, 63, 65, 66, 67].includes(codigo)) return "Chuvoso";

    if ([71, 73, 75, 77].includes(codigo)) return "Nevando";

    if ([80, 81, 82].includes(codigo)) return "Pancadas de chuva";

    if ([85, 86].includes(codigo)) return "Neve";

    if ([95, 96, 99].includes(codigo)) return "Tempestade";

    return "Condição variável";
}

function obterIconeClima(codigo) {

    if (codigo === 0) return "☀️";

    if ([1, 2, 3].includes(codigo)) return "🌤️";

    if ([45, 48].includes(codigo)) return "🌫️";

    if ([51, 53, 55, 56, 57].includes(codigo)) return "🌦️";

    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(codigo)) return "🌧️";

    if ([71, 73, 75, 77, 85, 86].includes(codigo)) return "❄️";

    if ([95, 96, 99].includes(codigo)) return "⛈️";

    return "🌡️";

}

// BOTÃO DE PESQUISA

botaoPesquisar.addEventListener("click", pesquisarClima);

// PESQUISAR AO APERTAR ENTER

campoCidade.addEventListener("keydown", function(evento) {

    if (evento.key === "Enter") {
        pesquisarClima();
    }

});

// USAR LOCALIZAÇÃO ATUAL

const botaoLocalizacao = document.getElementById("btn-localizacao");

botaoLocalizacao.addEventListener("click", function() {

    if (!navigator.geolocation) {
        mensagemStatus.textContent =
            "Seu navegador não permite acessar a localização.";

        mensagemStatus.style.color = "#D9534F";
        return;
    }

    mensagemStatus.textContent = "Identificando sua localização...";
    mensagemStatus.style.color = "#347D68";

    botaoLocalizacao.disabled = true;

    navigator.geolocation.getCurrentPosition(

        async function(posicao) {

            const latitude = posicao.coords.latitude;
            const longitude = posicao.coords.longitude;

            try {

                // BUSCAR O CLIMA PELAS COORDENADAS

                const resposta = await fetch(
                    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`
                );

                const dados = await resposta.json();
                const clima = dados.current;

                // ATUALIZAR A TELA

                document.getElementById("nome-cidade").textContent =
                    "Minha localização";

                document.getElementById("descricao-clima").textContent =
                    "Condições atuais do tempo";

                document.getElementById("temperatura").textContent =
                    `${Math.round(clima.temperature_2m)}°C`;

                document.getElementById("umidade").textContent =
                    `${clima.relative_humidity_2m}%`;

                document.getElementById("vento").textContent =
                    `${clima.wind_speed_10m} km/h`;

                document.getElementById("sensacao").textContent =
                    `${Math.round(clima.apparent_temperature)}°C`;

                document.getElementById("icone-clima").textContent =
                    obterIconeClima(clima.weather_code);

                // ATUALIZAR A PREVISÃO

                const respostaPrevisao = await fetch(
                    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`
                );

                const dadosPrevisao = await respostaPrevisao.json();

                mostrarPrevisao(dadosPrevisao.daily);

                // ATUALIZAR DATA E HORÁRIO

                const agora = new Date();

                document.getElementById("ultima-atualizacao").textContent =
                    `Última atualização: ${agora.toLocaleDateString("pt-BR")} às ${agora.toLocaleTimeString("pt-BR", {hour: "2-digit", minute: "2-digit"})}`;

                mensagemStatus.textContent = "Localização encontrada com sucesso!";
                mensagemStatus.style.color = "#347D68";

            } catch (erro) {

                console.error(erro);

                mensagemStatus.textContent =
                    "Não foi possível consultar o clima da sua localização.";

                mensagemStatus.style.color = "#D9534F";

            } finally {

                botaoLocalizacao.disabled = false;

            }

        },

        function(erro) {

            mensagemStatus.textContent =
                "Não foi possível acessar sua localização. Verifique a permissão do navegador.";

            mensagemStatus.style.color = "#D9534F";

            botaoLocalizacao.disabled = false;

        }

    );

});
// HISTÓRICO DE PESQUISAS

function salvarNoHistorico(cidade) {

    let historico = JSON.parse(localStorage.getItem("historicoClima")) || [];

    historico = historico.filter(item => item !== cidade);

    historico.unshift(cidade);

    historico = historico.slice(0, 5);

    localStorage.setItem("historicoClima", JSON.stringify(historico));

    mostrarHistorico();
}


// MOSTRAR O HISTÓRICO NA TELA

function mostrarHistorico() {

    const listaHistorico = document.getElementById("lista-historico");

    const historico = JSON.parse(localStorage.getItem("historicoClima")) || [];

    listaHistorico.innerHTML = "";

    if (historico.length === 0) {

        listaHistorico.innerHTML = `
            <p class="historico-vazio">
                Suas cidades pesquisadas aparecerão aqui.
            </p>
        `;

        return;
    }

    historico.forEach(cidade => {

        const item = document.createElement("button");

        item.textContent = cidade;
        item.classList.add("cidade-historico");

        item.addEventListener("click", function() {

            campoCidade.value = cidade;
            pesquisarClima();

        });

        listaHistorico.appendChild(item);

    });

}


// CARREGAR O HISTÓRICO AO ABRIR A PÁGINA

mostrarHistorico();

// LIMPAR O HISTÓRICO DE PESQUISAS

const botaoLimparHistorico = document.getElementById("btn-limpar-historico");

botaoLimparHistorico.addEventListener("click", function() {

    localStorage.removeItem("historicoClima");

    mostrarHistorico();

});