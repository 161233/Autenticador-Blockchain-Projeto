// =======================================================
// DADOS FINAIS DO PROJETO - COPIADOS DO REMIX / EXPLORADOR
// =======================================================

// ENDEREÇO DO CONTRATO (De 15.jpg)
const CONTRACT_ADDRESS = "0x16D0F978880195DC59C3665E28418D11BC87C181"; 

// ABI CORRIGIDO (Contém as funções registrarHash e verificarHash)
const ABI = [
    {
        "inputs": [
            { "internalType": "bytes32", "name": "_hash", "type": "bytes32" }
        ],
        "name": "registrarHash",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            { "internalType": "bytes32", "name": "_hash", "type": "bytes32" }
        ],
        "name": "verificarHash",
        "outputs": [
            { "internalType": "bool", "name": "", "type": "bool" }
        ],
        "stateMutability": "view",
        "type": "function"
    }
];

// =======================================================
// VARIÁVEIS DE INTEGRAÇÃO
// =======================================================
let provider;
let signer;
let contract;

const feedback = document.getElementById('feedback');

// Função para exibir status (Feedback visual)
function updateFeedback(message, type = 'info') {
    feedback.textContent = `Status: ${message}`;
    feedback.className = type;
}

// Inicializa a conexão com Metamask
async function connectWallet() {
    if (typeof window.ethereum !== 'undefined') {
        try {
            // Solicita a conexão
            await window.ethereum.request({ method: 'eth_requestAccounts' });
            
            // Cria o provedor e o signatário
            provider = new ethers.providers.Web3Provider(window.ethereum);
            signer = provider.getSigner();
            
            // Cria a instância do contrato
            contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);
            
            updateFeedback("Conectado com sucesso. Selecione a Testnet Sepolia no Metamask.", 'success');
        } catch (error) {
            updateFeedback(`Erro ao conectar: ${error.message}`, 'error');
        }
    } else {
        updateFeedback("Metamask não detectado. Por favor, instale-o.", 'error');
    }
}

// -------------------------------------------------------
// FUNÇÃO DE GERAÇÃO E REGISTRO DE HASH (Funcionalidade 1 e 2)
// -------------------------------------------------------
document.getElementById('hashAndRegisterButton').addEventListener('click', async () => {
    const data = document.getElementById('dataInput').value;
    if (!data) {
        updateFeedback("Por favor, insira o texto ou dado para registrar.", 'error');
        return;
    }

    if (!contract) {
        updateFeedback("Erro: Carteira não conectada. Tente conectar novamente.", 'error');
        return;
    }

    try {
        updateFeedback("Gerando Hash Keccak256...", 'info');
        
        // Geração do hash Keccak256 (Funcionalidade 2)
        const dataHash = ethers.utils.keccak256(ethers.utils.toUtf8Bytes(data));
        document.getElementById('generatedHash').textContent = `Hash Gerado: ${dataHash}`;

        updateFeedback("Enviando transação para registrar o Hash na blockchain...", 'info');
        
        // Chamada da função registrarHash (Funcionalidade 3)
        const tx = await contract.registrarHash(dataHash);
        
        updateFeedback(`Transação de Registro enviada. Aguardando confirmação (Tx Hash: ${tx.hash})...`, 'info');
        
        await tx.wait(); // Espera a mineração do bloco
        
        updateFeedback(`✅ Hash ${dataHash} REGISTRADO com sucesso na blockchain!`, 'success');

    } catch (error) {
        // Trata erros de rejeição do Metamask ou falha na transação
        updateFeedback(`Erro ao registrar: ${error.message || 'Verifique o console para mais detalhes.'}`, 'error');
        console.error(error);
    }
});

// -------------------------------------------------------
// FUNÇÃO DE VERIFICAÇÃO DE HASH (Funcionalidade 4 e 5)
// -------------------------------------------------------
document.getElementById('verifyButton').addEventListener('click', async () => {
    const hashToVerify = document.getElementById('hashToVerify').value;
    
    if (!hashToVerify || !hashToVerify.startsWith('0x') || hashToVerify.length !== 66) {
        updateFeedback("Por favor, insira um Hash Keccak256 válido (ex: 0x...).", 'error');
        return;
    }

    if (!contract) {
        updateFeedback("Erro: Carteira não conectada. Tente conectar novamente.", 'error');
        return;
    }

    try {
        updateFeedback("Verificando registro na blockchain...", 'info');
        
        // Chamada da função verificarHash (Funcionalidade 4)
        const isRegistered = await contract.verificarHash(hashToVerify);
        
        if (isRegistered) {
            updateFeedback(`✅ VERIFICADO: Este hash ${hashToVerify} JÁ ESTÁ REGISTRADO na blockchain.`, 'success');
        } else {
            updateFeedback(`❌ NÃO VERIFICADO: Este hash ${hashToVerify} NÃO FOI ENCONTRADO.`, 'error');
        }
        
    } catch (error) {
        updateFeedback(`Erro ao verificar: ${error.message || 'Verifique o console para mais detalhes.'}`, 'error');
        console.error(error);
    }
});


// Conecta a carteira automaticamente ao carregar a página
connectWallet();