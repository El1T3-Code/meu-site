// REMOVIDO: Conexão com Firebase/Firestore e Auth. O modo é apenas para TESTE.

// === CONSTANTE DE CONFIGURAÇÃO ===
const ESTOQUE_BAIXO_THRESHOLD = 5; // Define o que é considerado estoque baixo

// Elementos principais
const telaInicial = document.getElementById('telaInicial');
const telaCadastro = document.getElementById('telaCadastro');
const secaoPedagogicos = document.getElementById('secaoPedagogicos');
const secaoLimpeza = document.getElementById('secaoLimpeza');
const secaoHigiene = document.getElementById('secaoHigiene');
const secaoObjetos = document.getElementById('secaoObjetos');
const secaoRelatorios = document.getElementById('secaoRelatorios'); 

// Elementos de Lista e Botões
const listaPedagogicos = document.getElementById('listaPedagogicos');
const listaLimpeza = document.getElementById('listaLimpeza');
const listaHigiene = document.getElementById('listaHigiene');
const listaObjetos = document.getElementById('listaObjetos');
const btnPedagogicos = document.getElementById('btnPedagogicos');
const btnLimpeza = document.getElementById('btnLimpeza');
const btnHigiene = document.getElementById('btnHigiene');
const btnObjetos = document.getElementById('btnObjetos');
const btnRelatorios = document.getElementById('btnRelatorios'); 

// Elementos dos Relatórios
const relatorioVencimento = document.getElementById('relatorioVencimento'); 
const relatorioEstoqueBaixo = document.getElementById('relatorioEstoqueBaixo'); 


// Elementos de Autenticação e Modais (ATUALIZADO)
const loginContainer = document.getElementById('loginContainer');
const cadastroContainerPrincipal = document.getElementById('cadastroContainerPrincipal');
const authMessage = document.getElementById('authMessage');
const recoverEmailContainer = document.getElementById('recoverEmailContainer'); 
const recoverPasswordContainer = document.getElementById('recoverPasswordContainer'); 
const recoveryMessage = document.getElementById('recoveryMessage'); 
const modal = document.getElementById('confirmModal');
const modalMensagem = document.getElementById('modalMensagem');

// Arrays locais para simular o banco de dados (MODO TESTE)
let produtosPedagogicos = [];
let produtosLimpeza = [];
let produtosHigiene = [];
let objetos = []; 

let itemParaRemover = null;
let tipoRemocao = ''; 

// Variáveis globais para rastrear a sessão (Teste)
let currentUserEmail = ''; 
let lastRegisteredUser = null; // Guarda os detalhes do último usuário cadastrado
let tempRecoveryEmail = ''; 

// === NOVO UI/UX: SNACKBAR FUNCTION ===
function showSnackbar(message, type = 'success', duration = 3000) {
    const snackbar = document.getElementById('snackbar');
    snackbar.textContent = message;
    snackbar.className = `snackbar show ${type}`; // Adiciona a classe 'show' e o tipo (success/error)

    setTimeout(function(){ 
        snackbar.className = snackbar.className.replace("show", ""); // Remove a classe 'show'
    }, duration);
}

// Inicia o sistema na tela de login
window.onload = function() {
    telaInicial.style.display = 'flex';
    if (modal) {
        modal.style.display = 'none';
    }
    // Adiciona alguns dados iniciais para teste (com FEFO e Estoque Baixo para testar o relatório)
    produtosPedagogicos.push({ id: 'p_ped1', nome: 'Lápis de Cor', validade: null, quantidade: 50, aviso: false, categoria: 'pedagogicos', unidade: 'Caixa' }); 
    produtosPedagogicos.push({ id: 'p_ped2', nome: 'Borracha', validade: null, quantidade: 3, aviso: false, categoria: 'pedagogicos', unidade: 'Unidade' }); // Estoque Baixo
    
    // Produto de Limpeza vencendo em 5 dias
    produtosLimpeza.push({ id: 'p_limp1', nome: 'Sabão Líquido Lote A', validade: new Date(Date.now() + 86400000 * 5), quantidade: 10, aviso: true, categoria: 'limpeza', unidade: 'Litro' }); 
    produtosLimpeza.push({ id: 'p_limp2', nome: 'Desinfetante', validade: new Date(Date.now() + 86400000 * 60), quantidade: 4, aviso: false, categoria: 'limpeza', unidade: 'Galão' }); // Estoque Baixo
    
    produtosHigiene.push({ id: 'p_hig1', nome: 'Papel Higiênico', validade: null, quantidade: 30, aviso: false, categoria: 'higiene', unidade: 'Rolo' }); 
    produtosHigiene.push({ id: 'p_hig2', nome: 'Sabonete Lote B', validade: new Date(Date.now() + 86400000 * 45), quantidade: 20, aviso: false, categoria: 'higiene', unidade: 'Unidade' });
    
    objetos.push({ id: 'o1', nome: 'Bola', descricao: 'Bola de futebol número 5', quantidade: 5 });
    objetos.push({ id: 'o2', nome: 'Cadeira', descricao: 'Cadeira plástica infantil', quantidade: 2 }); // Estoque Baixo
    loadDarkModePreference();
    
    // Simula um usuário pré-cadastrado para facilitar o teste da recuperação
    lastRegisteredUser = { nome: 'Usuário', sobrenome: 'Teste', idade: '25', sexo: 'Prefiro não dizer', email: 'teste@exemplo.com', senha: '123456' };
};


// === FUNÇÕES AUXILIARES DE TELA E NAVEGAÇÃO (ATUALIZADO) ===

function hideAllInitialContainers() {
    loginContainer.style.display = 'none';
    cadastroContainerPrincipal.style.display = 'none';
    recoverEmailContainer.style.display = 'none';
    recoverPasswordContainer.style.display = 'none';
    authMessage.textContent = '';
    recoveryMessage.textContent = '';
}

function mostrarLogin() {
    hideAllInitialContainers();
    loginContainer.style.display = 'block';
}

function mostrarCadastroAuth() {
    hideAllInitialContainers();
    cadastroContainerPrincipal.style.display = 'block'; 
    // Limpar campos de cadastro para novo uso
    document.getElementById('cadastroNome').value = '';
    document.getElementById('cadastroSobrenome').value = '';
    document.getElementById('cadastroIdade').value = '';
    document.getElementById('cadastroEmail').value = '';
    document.getElementById('cadastroSenha').value = '';
    document.getElementById('sexoMasc').checked = true;
}

function showRecoveryEmailStep() {
    hideAllInitialContainers();
    recoverEmailContainer.style.display = 'block';
}

function showRecoveryPasswordStep() {
    hideAllInitialContainers();
    recoverPasswordContainer.style.display = 'block';
    document.getElementById('resetEmailDisplay').textContent = `Redefinindo senha para: ${tempRecoveryEmail}`;
}

// === FUNÇÕES DE TESTE DE LOGIN/CADASTRO (SNACKBAR) ===

function fazerLoginTeste() {
    const email = document.getElementById('loginEmail').value;
    const senha = document.getElementById('loginSenha').value;

    if (!email || !senha) {
        authMessage.textContent = 'Preencha o e-mail e a senha para continuar.';
        showSnackbar('Preencha o e-mail e a senha.', 'error');
        return;
    }
    
    // Simulação: Verifica se o email e senha batem com o último cadastrado/alterado
    if (lastRegisteredUser && lastRegisteredUser.email === email && lastRegisteredUser.senha === senha) {
        currentUserEmail = email; 
        showSnackbar('Login de teste bem-sucedido!', 'success');
        mostrarCadastro();
    } else {
        // Se não houver usuário ou se a senha estiver errada
        authMessage.textContent = 'E-mail ou senha incorretos.';
        showSnackbar('E-mail ou senha incorretos.', 'error');
    }
}

function cadastrarUsuarioTeste() {
    // Busca os valores do novo formulário completo
    const nome = document.getElementById('cadastroNome').value.trim();
    const sobrenome = document.getElementById('cadastroSobrenome').value.trim();
    const idade = document.getElementById('cadastroIdade').value;
    const sexoElement = document.querySelector('input[name="cadastroSexo"]:checked');
    const sexo = sexoElement ? sexoElement.value : 'N/A';
    
    const email = document.getElementById('cadastroEmail').value;
    const senha = document.getElementById('cadastroSenha').value;

    if (!nome || !sobrenome || !email || senha.length < 6) {
        authMessage.textContent = 'Preencha Nome, Sobrenome, E-mail e Senha (mín. 6 caracteres) para continuar.';
        showSnackbar('Dados incompletos ou senha muito curta.', 'error');
        return;
    }
    
    lastRegisteredUser = { nome, sobrenome, idade, sexo, email, senha };
    
    // Prepara para login, mas volta para a tela de login
    document.getElementById('loginEmail').value = email;
    document.getElementById('loginSenha').value = senha;
    
    mostrarLogin(); 
    authMessage.textContent = 'Usuário cadastrado com sucesso! Use suas credenciais para Entrar.';
    showSnackbar('Usuário cadastrado com sucesso! Faça login.', 'success', 5000);
}

function fazerLogoutTeste() {
    showSnackbar("Logout de teste realizado.", 'success');
    currentUserEmail = ''; 
    const settingsMenu = document.getElementById('settingsMenu');
    if (settingsMenu) settingsMenu.style.display = 'none'; 
    mostrarLogin();
}

// === FUNÇÕES DE RECUPERAÇÃO DE SENHA (SNACKBAR) ===

function submitRecoveryEmail() {
    const email = document.getElementById('recoveryEmail').value.trim();
    
    if (!email) {
        recoveryMessage.textContent = 'Por favor, informe o e-mail cadastrado.';
        showSnackbar('Informe o e-mail.', 'error');
        return;
    }

    if (!lastRegisteredUser || lastRegisteredUser.email !== email) {
        recoveryMessage.textContent = 'E-mail não encontrado. Tente novamente ou cadastre-se.';
        showSnackbar('E-mail não encontrado.', 'error');
        return;
    }

    tempRecoveryEmail = email;
    showRecoveryPasswordStep();
    showSnackbar('E-mail verificado. Prossiga para a nova senha.', 'success');
}

function submitNewPassword() {
    const newPassword = document.getElementById('newPassword').value;
    const confirmNewPassword = document.getElementById('confirmNewPassword').value;

    if (newPassword.length < 6) {
        recoveryMessage.textContent = 'A nova senha deve ter no mínimo 6 caracteres.';
        showSnackbar('A nova senha deve ter no mínimo 6 caracteres.', 'error');
        return;
    }
    
    if (newPassword !== confirmNewPassword) {
        recoveryMessage.textContent = 'As senhas não coincidem. Digite novamente.';
        showSnackbar('As senhas não coincidem.', 'error');
        return;
    }
    
    if (lastRegisteredUser && lastRegisteredUser.email === tempRecoveryEmail) {
        lastRegisteredUser.senha = newPassword;
        tempRecoveryEmail = '';
        
        mostrarLogin(); 
        document.getElementById('loginEmail').value = lastRegisteredUser.email; 
        authMessage.textContent = 'Senha alterada com sucesso! Faça login com a nova senha.';
        showSnackbar('Senha alterada com sucesso! Faça login.', 'success', 5000);
    } else {
        showSnackbar('Erro interno na recuperação de senha.', 'error');
        mostrarLogin();
    }
}

// === CONFIGURAÇÕES (MANTIDAS) ===
function toggleSettingsMenu() {
    const menu = document.getElementById('settingsMenu');
    menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
}

function toggleDarkMode() {
    const body = document.body;
    const isDarkMode = body.classList.toggle('dark-mode');
    localStorage.setItem('darkMode', isDarkMode ? 'enabled' : 'disabled');
    const settingsMenu = document.getElementById('settingsMenu');
    if (settingsMenu) settingsMenu.style.display = 'none';
}

function loadDarkModePreference() {
    if (localStorage.getItem('darkMode') === 'enabled') {
        document.body.classList.add('dark-mode');
    }
}

function showAccountDetails() {
    const settingsMenu = document.getElementById('settingsMenu');
    if (settingsMenu) settingsMenu.style.display = 'none'; 
    
    const nameSpan = document.getElementById('accountName');
    const ageSpan = document.getElementById('accountAge');
    const genderSpan = document.getElementById('accountGender');
    const emailSpan = document.getElementById('accountEmail');
    const passwordSpan = document.getElementById('accountPassword');

    if (lastRegisteredUser) {
        nameSpan.textContent = `${lastRegisteredUser.nome} ${lastRegisteredUser.sobrenome}`;
        ageSpan.textContent = lastRegisteredUser.idade || 'Não informada';
        genderSpan.textContent = lastRegisteredUser.sexo;
        emailSpan.textContent = lastRegisteredUser.email;
    } else {
        nameSpan.textContent = 'Usuário Teste';
        ageSpan.textContent = 'N/A';
        genderSpan.textContent = 'N/A';
        emailSpan.textContent = currentUserEmail || 'N/A (Sessão de teste)';
    }

    passwordSpan.textContent = '******** (Apenas teste)'; 
    
    document.getElementById('accountModal').style.display = 'flex';
}

// === FUNÇÕES GERAIS E CONTROLE DE TELAS (MANTIDAS) ===

function mostrarCadastro() {
  telaInicial.style.display = 'none';
  telaCadastro.style.display = 'block';
  filtrarProdutos('pedagogicos');
  filtrarProdutos('limpeza');
  filtrarProdutos('higiene');
  filtrarObjetos();
  mostrarSecao('pedagogicos');
}

function mostrarSecao(secao) {
    secaoPedagogicos.style.display = 'none';
    secaoLimpeza.style.display = 'none';
    secaoHigiene.style.display = 'none';
    secaoObjetos.style.display = 'none';
    secaoRelatorios.style.display = 'none'; 
    
    btnPedagogicos.disabled = false;
    btnLimpeza.disabled = false;
    btnHigiene.disabled = false;
    btnObjetos.disabled = false;
    btnRelatorios.disabled = false; 

    switch(secao) {
        case 'pedagogicos':
            secaoPedagogicos.style.display = 'block';
            btnPedagogicos.disabled = true;
            break;
        case 'limpeza':
            secaoLimpeza.style.display = 'block';
            btnLimpeza.disabled = true;
            break;
        case 'higiene':
            secaoHigiene.style.display = 'block';
            btnHigiene.disabled = true;
            break;
        case 'objetos':
            secaoObjetos.style.display = 'block';
            btnObjetos.disabled = true;
            break;
        case 'relatorios':
            secaoRelatorios.style.display = 'block';
            btnRelatorios.disabled = true;
            carregarRelatorios();
            break;
    }
}

function carregarRelatorios() {
    const todosProdutos = [
        ...produtosPedagogicos,
        ...produtosLimpeza,
        ...produtosHigiene
    ];
    
    const produtosVencendo = todosProdutos
        .filter(p => p.validade && (p.validade.getTime() - new Date().getTime()) < (30 * 24 * 60 * 60 * 1000) && (p.validade.getTime() - new Date().getTime()) > 0)
        .sort((a, b) => a.validade.getTime() - b.validade.getTime()); 
    
    // Atualiza a flag aviso para exibição correta na lista principal
    todosProdutos.forEach(p => {
        p.aviso = p.validade ? (p.validade.getTime() - new Date().getTime()) < (30 * 24 * 60 * 60 * 1000) && (p.validade.getTime() - new Date().getTime()) > 0 : false;
    });

    renderizarRelatorio(relatorioVencimento, produtosVencendo, 'validade');

    const produtosEstoqueBaixo = todosProdutos
        .filter(p => p.quantidade <= ESTOQUE_BAIXO_THRESHOLD && p.quantidade > 0)
        .sort((a, b) => a.quantidade - b.quantidade); 

    renderizarRelatorio(relatorioEstoqueBaixo, produtosEstoqueBaixo, 'estoque');
    
    if (produtosVencendo.length === 0) {
         relatorioVencimento.innerHTML = '<li>🎉 Nenhum produto vencendo em breve! 🎉</li>';
    }
    if (produtosEstoqueBaixo.length === 0) {
         relatorioEstoqueBaixo.innerHTML = '<li>✅ Estoque em níveis normais.</li>';
    }
}

function renderizarRelatorio(ulElement, lista, tipo) {
    ulElement.innerHTML = ''; 
    
    lista.forEach(produto => {
        const li = document.createElement('li');
        let categoriaCor = ''; 
        if (produto.categoria === 'limpeza') categoriaCor = 'background-color: #ffe0b2;'; 
        else if (produto.categoria === 'higiene') categoriaCor = 'background-color: #c8e6c9;'; 
        else if (produto.categoria === 'pedagogicos') categoriaCor = 'background-color: #bbdefb;'; 
        
        li.style.cssText = `display: flex; justify-content: space-between; padding: 10px; margin-bottom: 5px; border-radius: 5px; border-left: 5px solid #2c7ae7; ${categoriaCor}`;

        let infoExtra = '';
        let quantidadeSpan = `<span style="font-weight: bold; margin-left: 15px;">Qtd: ${produto.quantidade} ${produto.unidade || ''}</span>`;

        if (tipo === 'validade' && produto.validade) {
            const dataStr = new Date(produto.validade).toLocaleDateString('pt-BR');
            infoExtra = `<span class="vencendo" style="margin-left: 15px;">Vence em: ${dataStr}</span>`;
        }
        
        li.innerHTML = `
            <div>
                <span style="font-weight: bold; font-size: 1.1em;">${produto.nome}</span> 
                <span style="font-size: 0.9em; color: #666;">(${produto.categoria.charAt(0).toUpperCase() + produto.categoria.slice(1)})</span>
            </div>
            <div>
                ${quantidadeSpan}
                ${infoExtra}
            </div>
        `;
        ulElement.appendChild(li);
    });
}

function getProdutoInputs(categoria) {
    switch (categoria) {
        case 'pedagogicos':
            return {
                nomeInput: document.getElementById('produtoPedagogicoNome'),
                unidadeInput: document.getElementById('produtoPedagogicoUnidade'),
                validadeInput: document.getElementById('produtoPedagogicoValidade'),
                quantidadeInput: document.getElementById('produtoPedagogicoQuantidade')
            };
        case 'limpeza':
            return {
                nomeInput: document.getElementById('produtoLimpezaNome'),
                unidadeInput: document.getElementById('produtoLimpezaUnidade'),
                validadeInput: document.getElementById('produtoLimpezaValidade'),
                quantidadeInput: document.getElementById('produtoLimpezaQuantidade')
            };
        case 'higiene':
            return {
                nomeInput: document.getElementById('produtoHigieneNome'),
                unidadeInput: document.getElementById('produtoHigieneUnidade'),
                validadeInput: document.getElementById('produtoHigieneValidade'),
                quantidadeInput: document.getElementById('produtoHigieneQuantidade')
            };
        default:
            return null;
    }
}


// === CADASTRO DE PRODUTO (SNACKBAR) ===
function cadastrarProduto(categoria) {
    const inputs = getProdutoInputs(categoria);
    
    if (!inputs) {
        showSnackbar('Erro: Categoria de cadastro inválida.', 'error');
        return;
    }
    
    const { nomeInput, unidadeInput, validadeInput, quantidadeInput } = inputs;

    const nome = nomeInput.value.trim();
    const unidade = unidadeInput.value.trim(); 
    const validadeStr = validadeInput.value;
    const quantidade = parseInt(quantidadeInput.value);

    if (!nome || !unidade || isNaN(quantidade) || quantidade <= 0) {
        showSnackbar('Por favor, preencha o Nome, Unidade e Quantidade corretamente.', 'error');
        return;
    }

    const dataValidade = validadeStr ? new Date(validadeStr) : null;
    const isVencendo = dataValidade ? (dataValidade.getTime() - new Date().getTime()) < (30 * 24 * 60 * 60 * 1000) && (dataValidade.getTime() - new Date().getTime()) > 0 : false;
    
    const produto = {
        id: `p_${categoria}_${Date.now()}`, 
        nome,
        unidade, 
        validade: dataValidade,
        quantidade,
        categoria,
        aviso: isVencendo
    };

    switch(categoria) {
        case 'pedagogicos':
            produtosPedagogicos.push(produto);
            break;
        case 'limpeza':
            produtosLimpeza.push(produto);
            break;
        case 'higiene':
            produtosHigiene.push(produto);
            break;
    }
    
    showSnackbar(`"${nome}" cadastrado com sucesso!`, 'success');
    
    nomeInput.value = '';
    validadeInput.value = '';
    quantidadeInput.value = '';

    filtrarProdutos(categoria); 
}


// === FUNÇÕES DE MOVIMENTAÇÃO DE ESTOQUE (SNACKBAR) ===

function movimentarQuantidade(id, categoria, tipo) {
    let arrayProdutos;
    let listaAtualizar;

    switch(categoria) {
        case 'pedagogicos': arrayProdutos = produtosPedagogicos; listaAtualizar = 'pedagogicos'; break;
        case 'limpeza': arrayProdutos = produtosLimpeza; listaAtualizar = 'limpeza'; break;
        case 'higiene': arrayProdutos = produtosHigiene; listaAtualizar = 'higiene'; break;
        default: return;
    }

    const produto = arrayProdutos.find(p => p.id === id);
    if (!produto) return;

    const acaoVerbo = tipo === 'aumentar' ? 'Quantos itens entraram' : 'Quantos produtos saíram';
    const simbolo = tipo === 'aumentar' ? '+' : '-';
    
    const saidaStr = prompt(`${acaoVerbo} do estoque? (Quantidade atual: ${produto.quantidade} ${produto.unidade})`);
    
    if (saidaStr === null) return; 

    const quantidade = parseInt(saidaStr);

    if (isNaN(quantidade) || quantidade <= 0) {
        showSnackbar("Quantidade inválida. Por favor, insira um número positivo.", 'error');
        return;
    }

    if (tipo === 'diminuir' && quantidade > produto.quantidade) {
        showSnackbar(`Não é possível dar baixa em ${quantidade} itens. Estoque atual: ${produto.quantidade}.`, 'error');
        return;
    }

    if (tipo === 'diminuir') {
        produto.quantidade -= quantidade;
    } else if (tipo === 'aumentar') {
        produto.quantidade += quantidade;
    }
    
    showSnackbar(`${simbolo}${quantidade} ${produto.unidade} de "${produto.nome}" processados. Novo estoque: ${produto.quantidade}`, 'success');

    filtrarProdutos(listaAtualizar);
}

function diminuirQuantidade(id, categoria) {
    movimentarQuantidade(id, categoria, 'diminuir');
}

function aumentarQuantidade(id, categoria) {
    movimentarQuantidade(id, categoria, 'aumentar');
}


// === FUNÇÃO FILTRAR PRODUTOS (ATUALIZADA com Indicadores e Filtros Rápidos) ===
function filtrarProdutos(categoria) {
  let arrayProdutos;
  let listaElemento;
  let pesquisaElemento;
  let filtroBaixoElement; 
  let filtroVencendoElement; 
  let totalIndicator; 
  let baixoIndicator; 

  switch(categoria) {
      case 'pedagogicos':
          arrayProdutos = produtosPedagogicos;
          listaElemento = listaPedagogicos;
          pesquisaElemento = document.getElementById('pesquisaPedagogicos');
          filtroBaixoElement = document.getElementById('filtroBaixoPedagogicos');
          filtroVencendoElement = document.getElementById('filtroVencendoPedagogicos');
          totalIndicator = document.getElementById('pedagogicosTotal');
          baixoIndicator = document.getElementById('pedagogicosBaixo');
          break;
      case 'limpeza':
          arrayProdutos = produtosLimpeza;
          listaElemento = listaLimpeza;
          pesquisaElemento = document.getElementById('pesquisaLimpeza');
          filtroBaixoElement = document.getElementById('filtroBaixoLimpeza');
          filtroVencendoElement = document.getElementById('filtroVencendoLimpeza');
          totalIndicator = document.getElementById('limpezaTotal');
          baixoIndicator = document.getElementById('limpezaBaixo');
          break;
      case 'higiene':
          arrayProdutos = produtosHigiene;
          listaElemento = listaHigiene;
          pesquisaElemento = document.getElementById('pesquisaHigiene');
          filtroBaixoElement = document.getElementById('filtroBaixoHigiene');
          filtroVencendoElement = document.getElementById('filtroVencendoHigiene');
          totalIndicator = document.getElementById('higieneTotal');
          baixoIndicator = document.getElementById('higieneBaixo');
          break;
      default:
          return;
  }
  
  const termo = pesquisaElemento.value.toLowerCase();
  listaElemento.innerHTML = '';
  
  // 1. Aplicar filtros rápidos
  const filtrarPorBaixo = filtroBaixoElement ? filtroBaixoElement.checked : false;
  const filtrarPorVencendo = filtroVencendoElement ? filtroVencendoElement.checked : false;

  let produtosFiltrados = arrayProdutos.filter((produto) => {
      const termoMatch = produto.nome.toLowerCase().includes(termo);
      const baixoMatch = produto.quantidade <= ESTOQUE_BAIXO_THRESHOLD && produto.quantidade > 0;
      const vencendoMatch = produto.aviso;
      
      let filtroStatusMatch = true;
      
      if (filtrarPorBaixo && !baixoMatch) {
          filtroStatusMatch = false; 
      }
      
      if (filtrarPorVencendo && !vencendoMatch) {
          filtroStatusMatch = false; 
      }
      
      if (!filtrarPorBaixo && !filtrarPorVencendo) {
          return termoMatch;
      }
      
      // Se há filtros de status ativos, o produto deve satisfazer todos E o termo de pesquisa (se houver)
      if (filtrarPorBaixo || filtrarPorVencendo) {
          return termoMatch && filtroStatusMatch;
      }
      
      return termoMatch;
  });

  // 2. Cálculo e Atualização dos Indicadores (Baseado no array original)
  const totalProdutos = arrayProdutos.length;
  const baixoProdutosCount = arrayProdutos.filter(p => p.quantidade <= ESTOQUE_BAIXO_THRESHOLD && p.quantidade > 0).length;
  
  if (totalIndicator) {
      totalIndicator.innerHTML = `Total de Itens: <br> <strong>${totalProdutos}</strong>`;
  }
  if (baixoIndicator) {
      baixoIndicator.innerHTML = `Estoque Baixo: <br> <strong>${baixoProdutosCount}</strong>`;
  }

  // 3. Ordenação (Vencendo primeiro, depois Baixo Estoque)
  const produtosExibidos = produtosFiltrados.sort((a, b) => {
    if (a.aviso && !b.aviso) return -1;
    if (!a.aviso && b.aviso) return 1;
    
    const aBaixo = a.quantidade <= ESTOQUE_BAIXO_THRESHOLD;
    const bBaixo = b.quantidade <= ESTOQUE_BAIXO_THRESHOLD;
    if (aBaixo && !bBaixo) return -1;
    if (!aBaixo && bBaixo) return 1;
    
    if (a.validade && b.validade) return a.validade.getTime() - b.validade.getTime();
    
    return a.nome.localeCompare(b.nome);
  });


  // 4. Renderização (com Ícones)
  produtosExibidos.forEach((produto) => {
      const li = document.createElement('li');
      
      let statusClass = '';
      if (produto.aviso) {
          statusClass = 'status-vencendo';
      } else if (produto.quantidade <= ESTOQUE_BAIXO_THRESHOLD && produto.quantidade > 0) {
          statusClass = 'status-baixo';
      }
      li.className = statusClass;
      
      let dataValidadeStr = '';
      if (produto.validade) {
          const dataValidade = new Date(produto.validade); 
          dataValidadeStr = ` - Validade: ${dataValidade.toLocaleDateString('pt-BR')}`;
      }
      
      const vencendoTexto = produto.aviso ? ' ⚠️ (Vencendo em 30 dias)' : '';
      const estoqueBaixoTexto = produto.quantidade <= ESTOQUE_BAIXO_THRESHOLD && produto.quantidade > 0 && !produto.aviso ? ` ⬇️ (Baixo: ${produto.quantidade})` : '';

      li.innerHTML = `
        <span class="${produto.aviso ? 'vencendo' : ''}">
          ${produto.nome} - Quantidade: <strong>${produto.quantidade} ${produto.unidade}</strong> ${dataValidadeStr} ${vencendoTexto} ${estoqueBaixoTexto}
        </span>
        <div>
            <button class="aumentar-btn" onclick="aumentarQuantidade('${produto.id}', '${produto.categoria}')">➕ Entrada</button>
            <button class="diminuir-btn" onclick="diminuirQuantidade('${produto.id}', '${produto.categoria}')">➖ Baixa</button>
            <button class="remover-btn" onclick="abrirModalRemover('${produto.id}', 'produto', '${produto.categoria}')">🗑️ Remover</button>
        </div>
      `;
      listaElemento.appendChild(li);
  });
}

// === RESTANTE DO CÓDIGO (OBJETOS, MODAL) ATUALIZADO ===
function cadastrarObjeto() {
    const nome = document.getElementById('nomeObjeto').value.trim();
    const quantidade = parseInt(document.getElementById('quantidadeObjeto').value);

    if (!nome || isNaN(quantidade) || quantidade <= 0) {
        showSnackbar("Preencha todos os campos corretamente.", 'error');
        return;
    }

    const objeto = {
        id: `o${Date.now()}`, 
        nome,
        descricao: '', 
        quantidade,
        categoria: 'objetos'
    };

    objetos.push(objeto); 
    document.getElementById('nomeObjeto').value = '';
    document.getElementById('quantidadeObjeto').value = '';
    filtrarObjetos(); 
    showSnackbar(`Objeto "${nome}" cadastrado com sucesso!`, 'success');
}

function filtrarObjetos() {
    const termo = document.getElementById('pesquisaObjeto').value.toLowerCase();
    const lista = document.getElementById('listaObjetos');
    const totalIndicator = document.getElementById('objetosTotal');
    const baixoIndicator = document.getElementById('objetosBaixo');
    const filtroBaixoElement = document.getElementById('filtroBaixoObjetos'); 
    
    lista.innerHTML = '';
    
    const filtrarPorBaixo = filtroBaixoElement ? filtroBaixoElement.checked : false;

    // 1. Cálculo e Atualização dos Indicadores (Baseado no array original)
    const totalObjetos = objetos.length;
    const baixoObjetosCount = objetos.filter(o => o.quantidade <= ESTOQUE_BAIXO_THRESHOLD && o.quantidade > 0).length;

    if (totalIndicator) {
        totalIndicator.innerHTML = `Total de Itens: <br> <strong>${totalObjetos}</strong>`;
    }
    if (baixoIndicator) {
        baixoIndicator.innerHTML = `Estoque Baixo: <br> <strong>${baixoObjetosCount}</strong>`;
    }
    
    objetos.forEach((obj) => {
        const termoMatch = obj.nome.toLowerCase().includes(termo) || (obj.descricao && obj.descricao.toLowerCase().includes(termo));
        const baixoMatch = obj.quantidade <= ESTOQUE_BAIXO_THRESHOLD && obj.quantidade > 0;
        
        let filtroStatusMatch = true;
        if (filtrarPorBaixo && !baixoMatch) {
             filtroStatusMatch = false;
        }

        if (termoMatch && filtroStatusMatch) {
            const li = document.createElement('li');
            const descricaoTexto = obj.descricao ? ` - ${obj.descricao}` : '';
            
            let statusClass = '';
            if (baixoMatch) {
                statusClass = 'status-baixo';
            }
            li.className = statusClass;

            const estoqueBaixoTexto = baixoMatch ? ` ⬇️ (Baixo: ${obj.quantidade})` : '';
            
            li.innerHTML = `
                <strong>${obj.nome}</strong> ${descricaoTexto} - Quantidade: <strong>${obj.quantidade}</strong> ${estoqueBaixoTexto}
                <div>
                    <button class="aumentar-btn" onclick="aumentarQuantidadeObjetos('${obj.id}')">➕ Entrada</button>
                    <button class="diminuir-btn" onclick="diminuirQuantidadeObjetos('${obj.id}')">➖ Baixa</button>
                    <button class="remover-btn" onclick="abrirModalRemover('${obj.id}', 'objeto', 'objetos')">🗑️ Remover</button>
                </div>
            `;
            lista.appendChild(li);
        }
    });
}

function movimentarQuantidadeObjetos(id, tipo) {
    const objeto = objetos.find(o => o.id === id);
    if (!objeto) return;

    const acaoVerbo = tipo === 'aumentar' ? 'Quantos itens entraram' : 'Quantos objetos saíram';
    const simbolo = tipo === 'aumentar' ? '+' : '-';
    
    const saidaStr = prompt(`${acaoVerbo}? (Quantidade atual: ${objeto.quantidade})`);
    
    if (saidaStr === null) return; 

    const quantidade = parseInt(saidaStr);

    if (isNaN(quantidade) || quantidade <= 0) {
        showSnackbar("Quantidade inválida. Por favor, insira um número positivo.", 'error');
        return;
    }
    
    if (tipo === 'diminuir' && quantidade > objeto.quantidade) {
        showSnackbar(`Não é possível dar baixa em ${quantidade} itens. O estoque atual é de ${objeto.quantidade}.`, 'error');
        return;
    }

    if (tipo === 'diminuir') {
        objeto.quantidade -= quantidade;
    } else if (tipo === 'aumentar') {
        objeto.quantidade += quantidade;
    }
    
    showSnackbar(`${simbolo}${quantidade} itens de "${objeto.nome}" processados. Novo estoque: ${objeto.quantidade}`, 'success');
    filtrarObjetos();
}

function diminuirQuantidadeObjetos(id) {
    movimentarQuantidadeObjetos(id, 'diminuir');
}
function aumentarQuantidadeObjetos(id) {
    movimentarQuantidadeObjetos(id, 'aumentar');
}


function getItem(id, tipo, categoria) {
    if (tipo === 'produto') {
        let arrayProdutos;
        switch(categoria) {
            case 'pedagogicos': arrayProdutos = produtosPedagogicos; break;
            case 'limpeza': arrayProdutos = produtosLimpeza; break;
            case 'higiene': arrayProdutos = produtosHigiene; break;
            default: return null;
        }
        return arrayProdutos.find(p => p.id === id);
    } else if (tipo === 'objeto') {
        return objetos.find(o => o.id === id);
    }
    return null;
}


function abrirModalRemover(id, tipo, categoria) {
  itemParaRemover = { id, tipo, categoria };
  const item = getItem(id, tipo, categoria);
  
  if (item) {
      modalMensagem.textContent = `Tem certeza que deseja remover o ${tipo} "${item.nome}"?`;
      modal.style.display = 'block';
  }
}

function confirmarRemocao() {
  if (itemParaRemover) {
    const { id, tipo, categoria } = itemParaRemover;
    let nomeItem = 'Item';
    const item = getItem(id, tipo, categoria);
    if (item) nomeItem = item.nome;

    if (tipo === 'produto') {
      let arrayProdutos;
      switch(categoria) {
          case 'pedagogicos': arrayProdutos = produtosPedagogicos; break;
          case 'limpeza': arrayProdutos = produtosLimpeza; break;
          case 'higiene': arrayProdutos = produtosHigiene; break;
          default: arrayProdutos = null;
      }

      if (arrayProdutos) {
          const index = arrayProdutos.findIndex(p => p.id === id);
          if (index > -1) arrayProdutos.splice(index, 1);
          filtrarProdutos(categoria);
          showSnackbar(`Produto "${nomeItem}" removido com sucesso.`, 'success');
      }
    } else if (tipo === 'objeto') {
      const index = objetos.findIndex(o => o.id === id);
      if (index > -1) objetos.splice(index, 1);
      filtrarObjetos();
      showSnackbar(`Objeto "${nomeItem}" removido com sucesso.`, 'success');
    }
    itemParaRemover = null;
  }
  fecharModal();
}

function fecharModal() {
  document.getElementById('confirmModal').style.display = 'none';
  const accountModal = document.getElementById('accountModal');
  if (accountModal) accountModal.style.display = 'none';
}

window.onclick = function(event) {
  if (event.target === document.getElementById('confirmModal') || event.target === document.getElementById('accountModal')) {
    fecharModal();
  }
};